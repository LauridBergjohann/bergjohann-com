// From the Spatial Elements tool checkout, pass the supplied empty expanded hall.
import * as T from 'three';
import { readFile } from 'node:fs/promises';
import { add, at, box, save, texture } from '../model-making/geometry.mjs';
import { sharp } from './assets.mjs';

const yaw = -0.87;
const x = 3110;
const stone = 2830;
const depth = 2080;
// A rectilinear photograph on a plane perpendicular to the optical axis.
// Leave overscan on every edge for parallax. Never remap it as an HDR.
texture('lobby', await readFile(process.argv[2]), 'image/webp');
const wall = new T.PlaneGeometry(19350, (19350 * 941) / 1672)
	.rotateX(-0.09)
	.translate(0, 950, -7000);
const wallUV = wall.attributes.uv;
for (let i = 0; i < wallUV.count; i++) wallUV.setY(i, 1 - wallUV.getY(i));
add(wall, 0xffffff, 'lobby');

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
		const shade = Math.exp(-((gap / 365) ** 2)) * 0.67 + Math.exp(-((tyre / 105) ** 2)) * 0.48;
		const grain =
			noise() * 18 +
			Math.sin(0.004 * u + Math.sin(v * 0.017)) * 3 +
			3 * Math.sin((u + 2 * v) / 90) +
			noise() ** 8 * 4000;
		for (const [k, c] of [233, 213, 192].entries())
			rgb[(j * width + i) * 3 + k] = Math.min(255, (c + grain) * Math.max(0.085, 1 - shade));
	}
texture(
	'limestone',
	await sharp(rgb, { raw: { width, height, channels: 3 } })
		.jpeg({ quality: 86 })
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
	add(edge, 0xd1b699, 'edge');
	const shadow = new T.RingGeometry(0.9, 1.19, 128, 14).rotateX(-Math.PI / 2);
	const radii = Array.from(shadow.attributes.position.array)
		.filter((_, i) => i % 3 === 0)
		.map((u, i) => Math.hypot(u, shadow.attributes.position.getZ(i)));
	add(shadow.scale(stone, 1, depth).translate(0, -235, 0), 0, 'contact');
	radii.forEach((r, i) =>
		shadow.attributes.color.setW(i, 0.58 * Math.exp(-Math.max(0, r - 1) * 25))
	);
	at([705, 24, 1730], [-0.55, -0.15, 0], () => {
		box([0, 31, 0], [285, 124, 14], 0x725743, 4, 'edge');
		box([0, 31, 9], [274, 115, 6], 0xfff9ec, 2, 'edge');
		for (let i = 0; i < 4; i++)
			box([-28, 62 - i * 19, 13], [i === 0 ? 102 : 182, i === 0 ? 9 : 4, 1], 0x53463c, 0, 'edge');
	});
});
await save('atrium', new URL('../../static/assets/home/', import.meta.url), {
	unlit: ['lobby', 'contact'],
	finishes: { limestone: [0, 0.68], edge: [0, 0.61] },
	cull: ['lobby', 'edge', 'limestone']
});
