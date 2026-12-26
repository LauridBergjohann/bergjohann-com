import { PlaneGeometry } from 'three';
import { createRequire } from 'node:module';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { add, box, texture } from './geometry.mjs';

const sharp = createRequire(resolve('package.json'))('sharp');

export async function surfaces() {
	const assets = new URL('../../static/assets/', import.meta.url);
	// Retain the grain registration with the original normal and roughness maps.
	await sharp(fileURLToPath(new URL('playground/hero/wood.webp', assets)))
		.linear([0.46, 0.46, 0.46], [113, 91, 67])
		.webp({ quality: 79 })
		.toFile(fileURLToPath(new URL('model-making/birch.webp', assets)));

	// Print the 10 mm grid once. One mipmapped surface replaces overlapping
	// bars and raised diagonal lines that used to shimmer at grazing angles.
	const strokes = [];
	function line(x, y, u, v, width, ink, opacity) {
		strokes.push(
			'<path d="M' +
				x +
				' ' +
				y +
				' L' +
				u +
				' ' +
				v +
				'" stroke="' +
				ink +
				'" stroke-width="' +
				width +
				'" opacity="' +
				opacity +
				'"/>'
		);
	}
	for (let i = -25; i <= 25; i++) {
		const x = 265 + 10 * i;
		const rule = i % 5 === 0 ? 0.77 : 0.38;
		line(x, 9, x, 309, rule, '#86b4b1', 0.76);
		line(x, 311, x, i % 5 === 0 ? 316 : 314, 0.58, '#aacbc7', 0.85);
		if (Math.abs(i) <= 15) line(15, 159 + 10 * i, 515, 159 + 10 * i, rule, '#86b4b1', 0.76);
	}
	for (const y of [9, 309]) line(15, y, 315, 318 - y, 0.54, '#bfd0c5', 0.54);
	for (const [x, y, u, v] of [
		[35, 183, 187, 209],
		[48, 186, 170, 208],
		[57, 210, 82, 123],
		[64, 230, 101, 110],
		[266, 226, 378, 186],
		[316, 267, 361, 197],
		[340, 111, 366, 144],
		[69, 179, 161, 185],
		[172, 247, 241, 222]
	]) {
		line(x, y, u, v, 0.57, '#102632', 0.66);
		line(x, y + 0.55, u, v + 0.55, 0.36, '#afc6be', 0.48);
	}
	const svg =
		'<svg xmlns="http://www.w3.org/2000/svg" width="1060" height="636" viewBox="0 0 530 318"><rect width="530" height="318" fill="#205965"/>' +
		strokes.join('') +
		'</svg>';
	const { data, info } = await sharp(Buffer.from(svg))
		.removeAlpha()
		.raw()
		.toBuffer({ resolveWithObject: true });
	let seed = 130;
	for (let i = 0; i < data.length; i += 3) {
		seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
		const grain = (seed >>> 29) - 3;
		for (let c = 0; c < 3; c++) data[i + c] += grain;
	}
	const print = await sharp(data, { raw: info }).jpeg({ quality: 83 }).toBuffer();
	texture('cutting', print, 'image/jpeg', 9987);
	box([132, 1, -17], [530, 2, 318], '#205965', 0.8, 'grip');
	const face = new PlaneGeometry(528, 316).rotateX(-Math.PI / 2).translate(132, 2.14, -17);
	for (let i = 0; i < 4; i++) face.attributes.uv.setY(i, 1 - face.attributes.uv.getY(i));
	add(face, '#ffffff', 'cutting');
}
