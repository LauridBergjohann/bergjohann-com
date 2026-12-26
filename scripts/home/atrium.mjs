// Build from the tools checkout. Embed both supplied photographs unchanged.
import * as T from 'three';
import { readFile } from 'node:fs/promises';
import { add, at, box, save, texture } from '../model-making/geometry.mjs';
import { sharp } from './assets.mjs';

const x = -3060;
const stone = 2830;
const depth = 2080;
// A rectilinear photograph on a plane perpendicular to the optical axis.
// Leave overscan on every edge for parallax. Never remap it as an HDR.
// A 3:1 field spans ~1580 source pixels. The optical axis hits row 523.
// The opaque receiver and half-alpha pass use complementary linear gains.
const angle = Math.atan((2.58 - 1.28) / 20);
const widthMm = 19400;
const centerY = 1280 - 8750 * Math.tan(angle) + ((523 - 470.5) * widthMm) / 1672;
for (const mode of ['light', 'dark']) {
	const key = 'lobby-' + mode;
	const photo = await readFile(new URL('./werdegang-halle-' + mode + '.webp', import.meta.url));
	texture(key, photo, 'image/webp');
	// Keep the full photographic plane for the sides and shadows of the sign.
	const wall = new T.PlaneGeometry(widthMm, (widthMm * 941) / 1672)
		.rotateX(-angle)
		.translate(0, centerY, mode === 'dark' ? -8745 : -8750);
	const uv = wall.attributes.uv;
	for (let i = 0; i < uv.count; i++) uv.setY(i, 1 - uv.getY(i));
	add(wall, 0xffffff, key);
}

// A solid front face for the raised wordmark. Trace the sign once across both
// backplates, in sixths of a source pixel from (540,420). The rabbit stays in
// the photograph. Screen-space highlights no longer modulate individual strokes.
function sign() {
	const rect = (x, y, w, h) =>
		new T.Shape()
			.moveTo(x, y)
			.lineTo(x + w, y)
			.lineTo(x + w, y + h)
			.lineTo(x, y + h)
			.closePath();
	const v = new T.Shape()
		.moveTo(27, 59)
		.lineTo(68, 59)
		.lineTo(112, 226)
		.lineTo(155, 59)
		.lineTo(195, 59)
		.lineTo(137, 278)
		.lineTo(88, 278)
		.closePath();
	function a(x, y) {
		const glyph = new T.Shape()
			.moveTo(x + 14, y + 13)
			.bezierCurveTo(x + 69, y - 10, x + 117, y, x + 117, y + 53)
			.lineTo(x + 117, y + 164)
			.lineTo(x + 87, y + 164)
			.lineTo(x + 84, y + 150)
			.bezierCurveTo(x + 51, y + 183, x, y + 169, x, y + 122)
			.bezierCurveTo(x, y + 77, x + 28, y + 66, x + 81, y + 66)
			.bezierCurveTo(x + 81, y + 28, x + 56, y + 29, x + 16, y + 45)
			.closePath();
		glyph.holes.push(
			new T.Path()
				.moveTo(x + 81, y + 94)
				.bezierCurveTo(x + 53, y + 94, x + 36, y + 98, x + 36, y + 117)
				.bezierCurveTo(x + 36, y + 145, x + 81, y + 140, x + 81, y + 111)
				.closePath()
		);
		return glyph;
	}
	const dot = new T.Shape().absellipse(343, 72, 19, 21, 0, Math.PI * 2, false);
	const n = new T.Shape()
		.moveTo(651, 114)
		.lineTo(684, 114)
		.lineTo(687, 128)
		.bezierCurveTo(721, 96, 778, 105, 778, 161)
		.lineTo(778, 277)
		.lineTo(741, 277)
		.lineTo(741, 172)
		.bezierCurveTo(741, 138, 708, 136, 689, 161)
		.lineTo(689, 277)
		.lineTo(651, 277)
		.closePath();
	const t = new T.Shape()
		.moveTo(814, 66)
		.lineTo(850, 66)
		.lineTo(850, 112)
		.lineTo(891, 112)
		.lineTo(891, 145)
		.lineTo(850, 145)
		.lineTo(850, 221)
		.quadraticCurveTo(850, 249, 892, 241)
		.lineTo(892, 273)
		.bezierCurveTo(849, 288, 814, 275, 814, 235)
		.lineTo(814, 145)
		.lineTo(793, 145)
		.lineTo(793, 112)
		.lineTo(814, 112)
		.closePath();
	const letters = new T.ShapeGeometry(
		[
			v,
			a(182, 115),
			dot,
			rect(324, 119, 37, 158),
			rect(386, 50, 36, 227),
			rect(449, 48, 36, 229),
			a(505, 113),
			n,
			t
		],
		8
	);
	const unit = widthMm / 1672;
	letters
		.scale(unit / 6, -unit / 6, 1)
		.translate((540 - 836) * unit, (470.5 - 420) * unit, 0)
		.rotateX(-angle)
		.translate(0, centerY, -8725);
	add(letters, 0xffffff, 'wordmark');
}
sign();

// Soft grazing light on the plaster, registered to the photographed wall.
// Use a low-opacity unlit surface instead of amplifying noise in the shadows.
// Its right edge falls into shade before the plant.
const columns = [884, 985, 1190, 1360, 1450, 1510, 1550];
const levels = [0, 0.25, 0.65, 1];
const wash = new T.PlaneGeometry(1, 1, columns.length - 1, levels.length - 1);
add(wash, 0xffffff, 'wall-wash');
const { position, color } = wash.attributes;
for (let i = 0; i < position.count; i++) {
	const u = columns[i % columns.length],
		t = levels[Math.floor(i / columns.length)];
	const top = 123 - (u - 884) * 0.241,
		bottom = 629 + (u - 884) * 0.059;
	const v = top + t * (bottom - top);
	const strength =
		(1 - T.MathUtils.smoothstep(u, 1360, 1550)) * (0.96 - 0.42 * t + 0.04 * Math.sin(t * Math.PI));
	position.setXYZ(i, widthMm * (u / 1672 - 0.5), (widthMm * (470.5 - v)) / 1672, 0);
	color.setXYZ(i, strength, strength, strength);
}
wash.rotateX(-angle).translate(0, centerY, -8735);

// The Porsche carries its own contact shadow. Keep the stone bare during the flight.
const width = 1536,
	height = 1024,
	rgb = Buffer.alloc(width * height * 3);
let seed = 528;
const noise = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296 - 0.5;
for (let j = 0; j < height; j++)
	for (let i = 0; i < width; i++) {
		const u = (i / width - 0.5) * 2 * stone,
			v = (j / height - 0.5) * 2 * depth;
		const grain =
			noise() * 34 +
			Math.sin(0.004 * u + Math.sin(v * 0.017)) * 3 +
			3 * Math.sin((u + 2 * v) / 90) -
			Math.max(0, noise() - 0.45) * 1140;
		for (const [k, c] of [230, 207, 183].entries())
			rgb[(j * width + i) * 3 + k] = Math.min(255, c + grain);
	}
texture(
	'limestone',
	await sharp(rgb, { raw: { width, height, channels: 3 } })
		.jpeg({ quality: 86 })
		.toBuffer(),
	'image/jpeg'
);
const returnWidth = 1536,
	returnHeight = 48;
const cutStone = Buffer.alloc(returnWidth * returnHeight * 3);
for (let i = 0; i < returnWidth * returnHeight; i++) {
	const y = Math.floor(i / returnWidth);
	const grain = 19 * noise() - Math.max(0, noise() - 0.466) * 1400 - 15 * Math.exp(-y / 3);
	for (const [k, c] of [188, 163, 137].entries()) cutStone[i * 3 + k] = c + grain;
}
texture(
	'cutStone',
	await sharp(cutStone, { raw: { width: returnWidth, height: returnHeight, channels: 3 } })
		.jpeg({ quality: 87 })
		.toBuffer(),
	'image/jpeg'
);
at([x, 0, 0], [0, 0, 0], () => {
	const face = new T.CircleGeometry(1, 128).rotateX(-Math.PI / 2).scale(stone, 1, depth);
	const { position, uv } = face.attributes;
	for (let i = 0; i < position.count; i++)
		uv.setXY(i, 0.5 + position.getX(i) / (2 * stone), 0.5 + position.getZ(i) / (2 * depth));
	add(face, 0xffffff, 'limestone');
	const edge = new T.LatheGeometry(
		[
			[0.988, -234],
			[1, -220],
			[1.007, -195],
			[1.007, -18],
			[1.005, -6],
			[1, 0]
		].map(([r, y]) => new T.Vector2(r, y)),
		128
	).scale(stone, 1, depth);
	// A tile of its own keeps tyre shadows off the vertical return.
	add(edge, 0xffffff, 'cutStone');
	const shadow = new T.RingGeometry(0.9, 1.19, 128, 14).rotateX(-Math.PI / 2);
	const radii = Array.from(shadow.attributes.position.array)
		.filter((_, i) => i % 3 === 0)
		.map((u, i) => Math.hypot(u, shadow.attributes.position.getZ(i)));
	add(shadow.scale(stone, 1, depth).translate(0, -235, 0), 0, 'contact');
	radii.forEach((r, i) =>
		shadow.attributes.color.setW(i, 0.79 * Math.exp(-Math.max(0, r - 1) * 21))
	);
	at([-1160, 24, 1640], [-0.55, 0.17, 0], () => {
		box([0, 31, 0], [285, 124, 14], 0x725743, 4, 'edge');
		box([0, 31, 9], [274, 115, 6], 0xfff9ec, 2, 'edge');
		for (let i = 0; i < 4; i++)
			box([-28, 62 - i * 19, 13], [i === 0 ? 102 : 182, i === 0 ? 9 : 4, 1], 0x53463c, 0, 'edge');
	});
});
await save('atrium', new URL('../../static/assets/home/', import.meta.url), {
	unlit: ['lobby-light', 'lobby-dark', 'wall-wash', 'contact', 'wordmark'],
	finishes: {
		'lobby-dark': [0, 1, 0.5],
		'wall-wash': [0, 1, 0.032],
		limestone: [0, 0.68],
		cutStone: [0, 0.65],
		edge: [0, 0.61]
	},
	cull: ['lobby-light', 'lobby-dark', 'wall-wash', 'edge', 'limestone', 'cutStone']
});
