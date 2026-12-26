// Build from the tools checkout. Embed both supplied photographs unchanged.
import * as T from 'three';
import { readFile } from 'node:fs/promises';
import { add, at, box, save, texture } from '../model-making/geometry.mjs';
import { sharp } from './assets.mjs';

const yaw = 0.912;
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
	texture(
		key,
		await readFile(new URL('./werdegang-halle-' + mode + '.webp', import.meta.url)),
		'image/webp'
	);
	const wall = new T.PlaneGeometry(widthMm, (widthMm * 941) / 1672)
		.rotateX(-angle)
		.translate(0, centerY, mode === 'dark' ? -8745 : -8750);
	const uv = wall.attributes.uv;
	for (let i = 0; i < uv.count; i++) uv.setY(i, 1 - uv.getY(i));
	add(wall, 0xffffff, key);
}

// Millimetres in plinth space. Bake the directional shadow and four tyre
// footprints into the stone to keep the photographic floor untouched.
const width = 1536,
	height = 1024,
	rgb = Buffer.alloc(width * height * 3);
let seed = 528;
const noise = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296 - 0.5;
for (let j = 0; j < height; j++)
	for (let i = 0; i < width; i++) {
		const u = (i / width - 0.5) * 2 * stone,
			v = (j / height - 0.5) * 2 * depth;
		const a = (Math.cos(yaw) * u - Math.sin(yaw) * v) / 1.09,
			b = (Math.sin(yaw) * u + Math.cos(yaw) * v) / 1.09;
		const gap = Math.hypot(Math.max(0, Math.abs(a) - 664), Math.max(0, Math.abs(b) - 1630));
		const tyre = Math.hypot(
			Math.max(0, Math.abs(Math.abs(a) - 780) - 80),
			Math.min(Math.abs(b - 1227), Math.abs(b + 1044))
		);
		const spill = Math.hypot(
			Math.max(0, Math.abs(a - 150) - 590),
			Math.max(0, Math.abs(b - 160) - 1470)
		);
		const shade =
			Math.exp(-((gap / 310) ** 2)) * 0.63 +
			Math.exp(-((spill / 405) ** 2)) * 0.21 +
			Math.exp(-((tyre / 119) ** 2)) * 0.55;
		const grain =
			noise() * 34 +
			Math.sin(0.004 * u + Math.sin(v * 0.017)) * 3 +
			3 * Math.sin((u + 2 * v) / 90) -
			Math.max(0, noise() - 0.45) * 1140;
		for (const [k, c] of [230, 207, 183].entries())
			rgb[(j * width + i) * 3 + k] = Math.min(255, (c + grain) * Math.max(0.085, 1 - shade));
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
	unlit: ['lobby-light', 'lobby-dark', 'contact'],
	finishes: {
		'lobby-dark': [0, 1, 0.5],
		limestone: [0, 0.68],
		cutStone: [0, 0.65],
		edge: [0, 0.61]
	},
	cull: ['lobby-light', 'lobby-dark', 'edge', 'limestone', 'cutStone']
});
