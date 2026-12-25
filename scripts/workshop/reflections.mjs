// Reflection probe at belt height in the centre of the service bay.
// This is incident radiance, not a backdrop. Spatial Elements filters it with
// PMREM, so each surface sees the same fixtures through its own roughness.
import { createRequire } from 'node:module';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
const sharp = createRequire(resolve('package.json'))('sharp');

const fade = (x, half, soft) => Math.exp(-((Math.max(0, Math.abs(x) - half) / soft) ** 2));
const repeat = (x, step, count) =>
	x - step * Math.max(-count, Math.min(count, Math.round(x / step)));

function radiance(x, y, z) {
	const ceiling = 9.15 / Math.max(0.001, y);
	const wall = 10.65 / Math.max(Math.abs(x), Math.abs(z), 0.001);
	const h = 1.2 + wall * y;
	const along = wall * (Math.abs(x) > Math.abs(z) ? z : x);
	let cool = 0,
		warm = 0;
	if (ceiling < wall) {
		const u = repeat(x * ceiling, 6, 1),
			v = repeat(z * ceiling, 4.4, 2);
		// 3.64 m strip lights with a softer halo from the steel reflectors.
		cool =
			38 * fade(u, 1.82, 0.16) * fade(v, 0.22, 0.11) +
			2.8 * fade(u, 1.84, 0.43) * fade(v, 0.25, 0.49);
	} else if (h > 0) {
		const bay = repeat(along, 5, 2);
		cool = 1.65 * fade(bay, 1.84, 0.21) * fade(h - 3.85, 1.01, 0.26);
		cool += 10 * fade(bay, 1.78, 0.24) * fade(h - 6.08, 0.09, 0.13);
	}
	// The shades are behind the van, with a second pair at the side doors.
	for (const [u, v] of [
		[3.06, -9.52],
		[4.69, -9.52],
		[-3.25, -9.52],
		[-9.06, -9.52],
		[9.43, 4.95],
		[-9.43, 4.95]
	]) {
		const r = Math.hypot(u, 2.04, v);
		const d = (x * r - u) ** 2 + (y * r - 2.04) ** 2 + (z * r - v) ** 2;
		if (d < 6) warm += 46 * Math.exp(-d / 0.125) + 1.55 * Math.exp(-d / 1.5);
	}
	const bounce = 0.148 + 0.085 * Math.max(0, -y) + 0.09 * Math.max(0, y);
	return [
		bounce + 0.87 * cool + warm,
		bounce + 0.94 * cool + 0.56 * warm,
		bounce + cool + 0.21 * warm
	];
}

export async function reflections(out) {
	const width = 1024,
		height = width / 2;
	// Three vertically stacked logarithmic planes. Keep highlights above 1.0.
	const data = Buffer.alloc(width * height * 3);
	for (let j = 0; j < height; j++) {
		const phi = (0.5 - (j + 0.5) / height) * Math.PI;
		for (let i = 0; i < width; i++) {
			const theta = ((i + 0.5) / width - 0.5) * Math.PI * 2;
			const rgb = radiance(
				Math.cos(phi) * Math.cos(theta),
				Math.sin(phi),
				Math.cos(phi) * Math.sin(theta)
			);
			for (let c = 0; c < 3; c++)
				data[(j + c * height) * width + i] = Math.round((255 * Math.log2(1 + 64 * rgb[c])) / 20);
		}
	}
	await sharp(data, { raw: { width, height: height * 3, channels: 1 } })
		.webp({ lossless: true })
		.toFile(fileURLToPath(new URL('bay.loghdr.webp', out)));
}
