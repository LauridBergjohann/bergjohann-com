// Artwork is in panel coordinates. Compensate for foreshortening by
// sampling the bonnet more densely across than along the car.
import { texture } from '../model-making/geometry.mjs';
import { sharp } from './assets.mjs';

export const turquoise = '#00767a';
const paint = '<rect width="100%" height="100%" fill="' + turquoise + '"/>';
async function art(name, w, h, body, px = w, py = h) {
	const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${px}" height="${py}" viewBox="0 0 ${w} ${h}" preserveAspectRatio="none" font-family="Arial" font-weight="bold">${body}</svg>`;
	const bytes = await sharp(Buffer.from(svg)).webp({ lossless: true, effort: 4 }).toBuffer();
	// LINEAR_MIPMAP_NEAREST keeps small type from blending with a second, coarser level.
	texture(name, bytes, 'image/webp', 9985);
}
function text(x, y, label, size, ink = 'white', extra = '') {
	return `<text x="${x}" y="${y}" text-anchor="middle" fill="${ink}" font-size="${size}" ${extra}>${label}</text>`;
}

// Hand-lettered sponsor mark. The two sides share the outlines but never mirror the type.
const a =
	'M0 39Q13 32 30 32Q61 32 61 60V100H42V93Q35 102 20 102Q-3 102 -3 81Q-3 57 41 59Q41 44 14 51L3 55ZM41 71Q17 70 17 80Q17 89 29 86Q41 85 41 71Z';
function word(x, y, width, height, slant = 0) {
	return `<g transform="translate(${x - width / 2} ${y}) scale(${width / 417} ${height / 100}) skewX(${slant})" fill="white" fill-rule="evenodd" stroke="#00383c" stroke-width="6" paint-order="stroke fill" stroke-linejoin="round">
 <path d="M0 7H25L45 75L65 7H89L57 100H31Z"/>
 <path transform="translate(86)" d="${a}"/>
 <path d="M157 34H178V100H157ZM157 7H178V25H157ZM188 4H209V100H188ZM219 4H240V100H219Z"/>
 <path transform="translate(250)" d="${a}"/>
 <path d="M321 34H341V42Q348 32 363 32Q383 32 383 56V100H362V60Q362 48 353 49Q342 49 342 62V100H321Z"/>
 <path transform="translate(-2)" d="M394 16L415 10V34H430V50H415V78Q415 87 430 84V99Q394 109 394 81V50H385V34H394Z"/>
 </g>`;
}
const five = `<rect width="108" height="180" rx="3" fill="white"/>
<path fill="#101214" d="M17 7H99V35H43L40 69C56 55 96 53 99 97L99 130C99 191 6 191 8 130V120H39V134C39 155 68 155 68 134V103C68 80 43 81 39 101H10Z"/>`;
function number(x, y, w, h) {
	return `<g transform="translate(${x - w / 2} ${y}) scale(${w / 108} ${h / 180})">${five}</g>`;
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
const logo = `<g fill="white"><ellipse cx="100" cy="90" rx="86" ry="88"/><path d="M77 72C20 -14 86 -5 94 67Q101 66 107 67C120 -7 177 -8 125 75C154 91 141 140 107 142V130C122 130 127 119 124 110L109 113L101 120L94 113L77 110Q75 128 95 130V142C54 142 47 93 77 72Z" fill="#10262a"/><path d="M81 91L93 96M120 91L109 96M92 150Q100 163 109 150" fill="none" stroke="white" stroke-width="6"/></g>`;
const bands = ['#f7ad21', '#f34329', '#c21d6f'];
export async function racingGraphics() {
	for (const s of [-1, 1]) {
		const X = (z) => 1280 - s * z * 500;
		const stripes = bands
			.map(
				(
					color,
					i
				) => `<path d="M-530 ${683 - i * 17}H186Q260 ${683 - i * 17} ${299 - i * 17} 520 C350 ${260 - i * 17} 656 ${248 - i * 17} ${733 + i * 17} 532" fill="none" stroke="${color}" stroke-width="18"/>
 <path d="M-529 ${303 - i * 6}H492Q681 ${303 - i * 6} 565 220L359 98Q333 80 261 80H-215" fill="none" stroke="${color}" stroke-width="8"/>`
			)
			.join('');
		await art(
			s > 0 ? 'port' : 'starboard',
			2560,
			820,
			paint +
				`<g transform="translate(1280 0) scale(${s} 1)">${stripes}</g>` +
				number(X(0.66), 317, 123, 159) +
				word(X(0.31), 489, 695, 116) +
				`<g transform="translate(${X(0.04) - 69} 307) scale(.94)">${bunny}</g>` +
				word(X(1.48) - 6, 309, 287, 59, -9) +
				text(X(2.07), 456, 'GOODYEAR', 27, 'white', 'font-style="italic"') +
				text(X(2.23), 649, 'BOSCH', 31, '#0e232b'),
			2048,
			896
		);
	}
	// Shear the atlas along the bonnet's receding axis. At the display
	// angle this keeps a single mip level usable for both axes.
	await art(
		'bonnet',
		1760,
		800,
		paint +
			'<g transform="matrix(1 0 -1.2 1 960 0)">' +
			bands
				.map(
					(color, i) =>
						`<path fill="none" stroke="${color}" stroke-width="23" d="M${48 + i * 19} 0L${100 + i * 19} ${738 - i * 23}H${700 - i * 19}L${752 - i * 19} 0"/>`
				)
				.join('') +
			number(400, 30, 166, 189) +
			`<rect x="202" y="238" width="396" height="293" rx="5" fill="#0b171b"/>
 <g transform="translate(285 242) scale(1.15)">${logo}</g>` +
			word(396, 445, 337, 72) +
			'<rect x="176" y="551" width="448" height="96" fill="#b92319"/>' +
			text(400, 627, 'KREMER', 82, 'white', 'font-style="italic"') +
			'<path d="M379 712H421Q421 750 400 758Q379 750 379 712" fill="#f9b034" stroke="black" stroke-width="4"/><path d="M383 722H417M385 735H415" stroke="#b10b18" stroke-width="7"/></g>',
		1328,
		272
	);
	await art(
		'banner',
		1200,
		154,
		'<rect width="1200" height="154" fill="#10151b"/>' +
			'<g transform="translate(0 -11) scale(1 1.16)">' +
			text(600, 112, 'VAILLANT · KREMER', 88) +
			'</g>',
		1264,
		120
	);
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
			text(210, 158, 'BOSCH', 80, '#122225')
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
