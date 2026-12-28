// Shared panel coordinates for both viewing directions.
import { readFile } from 'node:fs/promises';
import { texture } from '../model-making/geometry.mjs';
import { sharp } from './assets.mjs';

export const turquoise = '#007b70';
const paint = '<rect width="100%" height="100%" fill="' + turquoise + '"/>';
async function art(name, w, h, body, px = w, py = h) {
	const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${px}" height="${py}" viewBox="0 0 ${w} ${h}" preserveAspectRatio="none" font-family="Arial" font-weight="bold">${body}</svg>`;
	const bytes = await sharp(Buffer.from(svg)).webp({ lossless: true, effort: 4 }).toBuffer();
	// The very shallow view across the bonnet picks a mip that blurs the
	// entire rabbit into a stripe. Sample its small print directly, and let
	// the larger side and roof textures use the closest mip.
	texture(name, bytes, 'image/webp', name === 'bonnet' ? 9729 : 9985);
}
function text(x, y, label, size, ink = 'white', extra = '') {
	return `<text x="${x}" y="${y}" text-anchor="middle" fill="${ink}" font-size="${size}" ${extra}>${label}</text>`;
}

// Hand-lettered sponsor mark. The two sides share the outlines but never mirror the type.
const a =
	'M0 39Q13 32 30 32Q61 32 61 60V100H42V93Q35 102 20 102Q-3 102 -3 81Q-3 57 41 59Q41 44 14 51L3 55ZM41 71Q17 70 17 80Q17 89 29 86Q41 85 41 71Z';
function word(x, y, width, height, ink = 'white') {
	return `<g transform="translate(${x - width / 2} ${y}) scale(${width / 428} ${height / 100})" fill="${ink}" fill-rule="evenodd" stroke="#12212a" stroke-width="${ink === 'white' ? 8 : 0}" paint-order="stroke fill" stroke-linejoin="round">
 <path d="M0 7H25L45 75L65 7H89L57 100H31Z"/>
 <path transform="translate(86)" d="${a}"/>
 <path d="M157 34H178V100H157ZM157 7H178V25H157ZM188 4H209V100H188ZM219 4H240V100H219Z"/>
 <path transform="translate(250)" d="${a}"/>
 <path d="M321 34H341V42Q348 32 363 32Q383 32 383 56V100H362V60Q362 48 353 49Q342 49 342 62V100H321Z"/>
 <path transform="translate(-2)" d="M394 16L415 10V34H430V50H415V78Q415 87 430 84V99Q394 109 394 81V50H385V34H394Z"/>
 </g>`;
}
function number(x, y, w, h, angle = 0) {
	return `<g transform="translate(${x} ${y}) rotate(${angle}) scale(${w / 108} ${h / 180}) translate(-54 -90)">
 <rect width="108" height="180" rx="2" fill="white"/>
 <path fill="#14121a" fill-rule="evenodd" d="M92 133C92 186 17 186 16 141H31C33 165 76 164 76 134V98C52 119 15 105 15 72V45C15 -6 92 -6 92 45ZM33 45V72C33 99 74 99 74 72V45C74 17 33 17 33 45Z"/></g>`;
}
// Period service mascot with raised thumb, overalls, boots and yellow ears.
const bunny = `<g stroke="#191d21" stroke-width="3.6" stroke-linejoin="round" stroke-linecap="round" fill="#ffb534">
<path d="M71 145L67 185L56 190Q49 198 61 198L84 196L85 156L91 154L98 181L93 188Q102 195 125 181Q129 171 112 173L111 140Z"/>
<path d="M60 99Q46 105 27 86L24 72Q23 62 18 67L14 76L7 71Q0 74 5 88L12 95L23 94Q44 119 68 118L100 113L120 119L105 133L114 142Q152 121 132 105L112 91Z"/>
<path d="M56 96L72 92L76 109L97 105L98 89L112 94L108 117L110 149L85 156L83 147L81 156L59 160L62 116Z" fill="#007c72"/>
<path d="M70 115L99 110V127L85 137L71 133Z" fill="#f3ebc6"/><path d="M78 118L85 130L93 115" fill="none"/>
<path d="M60 52Q41 29 50 4Q58 -4 73 43Q71 -4 84 2Q98 13 82 48Q103 51 98 68Q113 88 90 98L66 104Q52 102 52 89Q26 88 39 67L52 64Z"/>
<path d="M64 46L54 13M78 44L83 10" stroke="#a35025"/>
<path d="M52 67C48 42 65 45 64 63C66 39 83 48 75 66Z" fill="white"/>
<ellipse cx="57" cy="61" rx="2" ry="5"/><ellipse cx="69" cy="60" rx="2" ry="5"/>
<path d="M38 68Q26 56 48 61L51 65Z" fill="#24232a"/>
<path d="M47 80Q67 86 83 69Q76 93 57 91Z" fill="#821d19"/>
<path d="M52 80L55 87L65 84L63 79Z" fill="white"/>
<path d="M84 67L89 71M38 74L22 72M40 77L23 79M72 74L96 68M73 77L94 78" stroke-width="2"/>
</g>`;
const bands = ['#ffb431', '#ff512e', '#cf317b'];
// Each side has its own reading direction. The coordinates here are 500 units
// per metre of the source mesh, with the origin under the middle of the cabin.
// The crown rolls inwards while the foot is almost vertical. Give the
// curved part more space in the projection so each stripe keeps its width.
function arch(edge, reverse = false) {
	const foot = 204 - edge * 10;
	const crown = 410 + edge * 22;
	const points = [
		[foot, 187],
		[foot + 48, 350 + edge * 4],
		[335 - edge * 10, crown],
		[491, crown],
		[637 + edge * 7, crown],
		[688 + edge * 12, 367 + edge * 14],
		[765 + edge * 10, 290 + edge * 10],
		[805 + edge * 6, 264 + edge * 14],
		[881, 271 + edge * 14]
	];
	const curve = (start, end) => points.slice(start, end).join(' ');
	if (reverse) {
		points.reverse();
		return `L${points[0]} Q${curve(1, 3)} C${curve(3, 9)}`;
	}
	return `M${points[0]} C${curve(1, 7)} Q${curve(7, 9)}`;
}

function flank(s) {
	const X = (z) => 1280 - s * z * 500;
	const stripes = bands
		.map((color, i) => {
			const d = i * 12;
			const h = 536 + d;
			// Overlap adjacent colours slightly to avoid hairlines after rasterization.
			return `<path fill="none" stroke="${color}" stroke-width="13" d="M-570 ${656 + i * 15} L-544 ${656 + i * 15} C${-517 + d} ${560 + i * 14} -466 ${h} -411 ${h} Q180 ${h - 1} 420 ${h + 9} C${498 + d} ${h + 12} ${505 + d} 588 ${461 + d} 621"/>
  <path fill="${color}" d="${arch(i)} ${arch(i + 1.04, true)}Z"/>`;
		})
		.join('');
	return (
		paint +
		`<g transform="translate(1280 820) scale(${s} -1)">${stripes}</g>` +
		number(X(0.553), 419, 110, 184) +
		word(X(0.429), 512, 557, 87) +
		`<g transform="translate(${X(0.265) - 63} 330) scale(.85 .89) rotate(8 65 100)">${bunny}</g>` +
		word(X(1.6), 330, 309, 69) +
		text(X(2.07), 456, 'GOODYEAR', 27, 'white', 'font-style="italic"') +
		text(X(-1.66), 473, 'GOODYEAR', 16, 'white', 'font-style="italic"')
	);
}

async function bonnet() {
	const logo = await readFile(new URL('./vaillant.png', import.meta.url));
	const trim = bands
		.map((color, i) => {
			const d = i * 17;
			return `<path fill="none" stroke="${color}" stroke-width="19" d="M${51 + d} 0L${167 + d} ${745 - d}Q400 ${762 - d} ${633 - d} ${745 - d}L${749 - d} 0"/>`;
		})
		.join('');
	return (
		paint +
		trim +
		`<g transform="translate(139 57) scale(.84 .86) rotate(12 65 100)">${bunny}</g>
 <path d="M618 64h32l-16 32Z" fill="#213573"/><path d="M630 70l10 10M640 70l-10 10" stroke="white" stroke-width="5"/>
 <circle cx="595" cy="48" r="13" fill="#e8393b" stroke="white" stroke-width="4"/>` +
		text(595, 56, 'E', 21) +
		number(404, 177, 106, 210, 55) +
		`<rect x="275" y="286" width="250" height="282" fill="#101214"/>
 <clipPath id="rabbit"><rect x="276" y="288" width="248" height="198"/></clipPath>
 <g clip-path="url(#rabbit)">
 <rect x="278" y="289" width="244" height="232" fill="white"/>
 <image xmlns:xlink="http://www.w3.org/1999/xlink" xlink:href="data:image/png;base64,${logo.toString('base64')}" x="274" y="285" width="252" height="244" preserveAspectRatio="none"/></g>
 <path fill="white" d="M275 480H525V527H484Q400 594 316 527H275Z"/>` +
		word(400, 484, 216, 36, '#111318') +
		text(400, 543, 'GEYSER', 22, '#111318', 'letter-spacing="3"') +
		`<rect x="218" y="604" width="364" height="55" rx="4" fill="white"/>
 <path d="M218 632H582" stroke="#dd4354" stroke-width="6"/>
 <rect x="291" y="604" width="218" height="55" fill="#c81c38"/>` +
		'<g transform="translate(400 0) scale(.62 1)">' +
		text(0, 646, 'Zukunftsberufe', 44) +
		'</g>' +
		'<path d="M379 701H421Q421 747 400 753Q379 747 379 701" fill="#f9b034" stroke="black" stroke-width="4"/><path d="M383 710H417M385 722H415" stroke="#b10b18" stroke-width="7"/>'
	);
}

export async function racingGraphics() {
	for (const side of [-1, 1])
		await art(side > 0 ? 'port' : 'starboard', 2560, 820, flank(side), 2048, 896);
	await art('bonnet', 800, 800, await bonnet(), 512, 384);
	await art(
		'roof',
		1400,
		1400,
		paint +
			`<g transform="translate(178 700) rotate(90)">${word(0, -54, 760, 107)}</g>
 <g transform="translate(1222 700) rotate(-90)">${word(0, -54, 760, 107)}</g>`,
		1024,
		1024
	);
	await art('banner', 8, 8, '<rect width="8" height="8" fill="#10151b"/>');
	await art(
		'number',
		720,
		164,
		'<rect width="720" height="164" fill="#151515"/><rect x="8" y="8" width="704" height="148" rx="12" fill="#fff"/><rect x="10" y="10" width="69" height="144" fill="#003b91"/>' +
			text(44, 134, 'D', 45) +
			text(392, 134, 'P  IA 89', 147, '#14151b'),
		512,
		140
	);
	await art(
		'bumper',
		800,
		100,
		'<rect width="800" height="100" fill="#151619"/>' +
			text(400, 84, 'GOODYEAR', 98, 'white', 'font-style="italic"'),
		512,
		76
	);

	await art(
		'sponsors',
		420,
		184,
		paint +
			'<rect x="28" y="12" width="364" height="70" rx="6" stroke="#122328" stroke-width="5" fill="none"/>' +
			text(210, 69, 'BILSTEIN', 62, '#0e2429') +
			text(210, 158, 'Shell', 80, '#122225')
	);
	await art(
		'headlamp',
		384,
		384,
		`<defs>
 <linearGradient id="silver" x2="0.2" y2="1"><stop stop-color="#f8ffff"/><stop offset=".21" stop-color="#233137"/><stop offset=".35" stop-color="#8f9b9b"/><stop offset=".49" stop-color="#ffffff"/><stop offset=".68" stop-color="#c1caca"/><stop offset=".92" stop-color="#30383d"/><stop offset="1" stop-color="#ffffff"/></linearGradient>
 <pattern id="fluting" patternUnits="userSpaceOnUse" width="21" height="90"><path d="M1 0V90M0 1H21" stroke="#1b3135" stroke-width="4"/><path d="M7 0V90" stroke="white" stroke-width="6"/></pattern>
 </defs>
 <rect width="384" height="384" fill="url(#silver)"/>
 <circle cx="192" cy="192" r="177" fill="none" stroke="#4a5051" stroke-width="12"/>
 <circle cx="192" cy="192" r="94" fill="none" stroke="#565960" stroke-width="9"/>
 <circle cx="192" cy="192" r="56" fill="url(#silver)" stroke="#676866" stroke-width="6"/>
 <rect width="384" height="384" fill="url(#fluting)" opacity=".55"/>
 <path d="M57 161Q79 43 219 52L183 98Q97 107 57 161" fill="white" opacity=".8"/>`
	);
}
