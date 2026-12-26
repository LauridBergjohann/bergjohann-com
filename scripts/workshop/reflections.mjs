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
	const side = Math.abs(x) > Math.abs(z);
	const gate = !side && z > 0;
	const along = wall * (side ? z * Math.sign(x) : x);
	let cool = 0,
		warm = 0,
		cabinet = 0;
	if (ceiling < wall) {
		const u = repeat(x * ceiling, 6, 1),
			v = repeat(z * ceiling, 4.4, 2);
		// 3.64 m strip lights with a softer halo from the steel reflectors.
		cool =
			38 * fade(u, 1.82, 0.16) * fade(v, 0.22, 0.11) +
			2.8 * fade(u, 1.84, 0.43) * fade(v, 0.25, 0.49);
	} else if (h > 0) {
		// Four 5.1 m bays per wall. Match the upper and lower rows of
		// seven-by-three panes, including the openings above the doors.
		const bay = Math.floor(along / 5.1);
		const u = along - (bay + 0.5) * 5.1;
		const lower = gate ? Math.abs(along) > 5.1 : bay === -1 || bay === 1;
		const v = h - (lower && h < 5.9 ? 3.77 : 8.08);
		const panes = fade(repeat(u, 0.625, 3), 0.232, 0.044) * fade(repeat(v, 0.78, 1), 0.302, 0.046);
		cool = (v > 0.39 ? 7.2 : v < -0.39 ? 3.4 : 5.2) * panes;
		cool += 15 * fade(u, 1.74, 0.16) * fade(h - 6.08, 0.06, 0.1);
		if (gate) {
			const door = Math.abs(along) - 1.92;
			cool += 4.2 * fade(repeat(door, 0.681, 2), 0.25, 0.04) * fade(h - 2.14, 0.12, 0.05);
		}
		// Low reflections of the red tool cabinets, their drawer pulls
		// and the illuminated bench reach the nearly vertical paintwork.
		if (side || gate) {
			const u = side ? along - 0.82 : Math.abs(along) - 4.6;
			cabinet = 1.1 * fade(u, 0.68, 0.15) * fade(h - 0.55, 0.48, 0.12);
			cool += 1.35 * fade(u, 0.58, 0.09) * fade(repeat(h - 0.61, 0.187, 2), 0.017, 0.025);
			warm += 1.3 * fade(u, 0.71, 0.09) * fade(h - 1.07, 0.032, 0.075);
		} else {
			const top = fade(along - 3.97, 1.53, 0.12);
			warm += top * (1.4 * fade(h - 1.55, 0.61, 0.17) + 10 * fade(h - 2.21, 0.02, 0.04));
		}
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
		if (d < 6) warm += 15 * Math.exp(-d / 0.116) + 1.1 * Math.exp(-d / 1.5);
	}
	const bounce = 0.148 + 0.085 * Math.max(0, -y) + 0.09 * Math.max(0, y);
	return [
		bounce + 0.87 * cool + warm + cabinet,
		bounce + 0.94 * cool + 0.56 * warm + 0.17 * cabinet,
		bounce + cool + 0.21 * warm + 0.09 * cabinet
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
