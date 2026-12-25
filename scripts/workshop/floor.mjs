import { createRequire } from 'node:module';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
const sharp = createRequire(resolve('package.json'))('sharp');

export async function floor(out) {
	const size = 768;
	const pixels = Buffer.alloc(size * size * 4);
	for (let i = 0; i < size * size; i++) {
		const u = (i % size) / size,
			v = Math.floor(i / size) / size,
			x = (u - 0.5) * 6,
			z = (v - 0.5) * 6;
		// Diffuse underside occlusion combined with the four tyre contact patches.
		const d = Math.hypot(Math.max(0, Math.abs(x) - 0.54), Math.max(0, Math.abs(z) - 1.75));
		const ground = Math.hypot(
			Math.max(0, Math.abs(Math.abs(x) - 0.763) - 0.07),
			Math.min(Math.abs(z - 1.103), Math.abs(z + 1.355))
		);
		pixels[i * 4 + 3] = Math.min(
			245,
			168 * Math.exp(-5 * d * d) + 150 * Math.exp(-204 * ground * ground)
		);
	}
	await sharp(pixels, { raw: { width: size, height: size, channels: 4 } })
		.webp({ lossless: true })
		.toFile(fileURLToPath(new URL('shade.webp', out)));
	await concrete(out);
}

// Repeatable value noise in room coordinates. Separate scales for worn patches,
// aggregate and fine grit so the surface still reads at grazing angles.
export function weather(seed) {
	const random = () => {
		seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
		return seed / 4294967296;
	};
	const table = Float32Array.from({ length: 65536 }, () => random() - 0.5);
	const noise = (x, y) => {
		const i = Math.floor(x),
			j = Math.floor(y);
		const u = x - i,
			v = y - j,
			k = (i + 257 * j) & 65535;
		return (
			(1 - v) * ((1 - u) * table[k] + u * table[(k + 1) & 65535]) +
			v * ((1 - u) * table[(k + 257) & 65535] + u * table[(k + 258) & 65535])
		);
	};
	return { random, noise };
}
export const clamp = (v) => Math.max(0, Math.min(1, v));
export const byte = (v) => Math.round(Math.max(0, Math.min(255, v)));

async function concrete(out) {
	const n = 2560,
		span = 36.21,
		unit = n / span;
	const stone = Buffer.alloc(n * n * 3),
		rough = Buffer.alloc(n * n),
		oil = new Float32Array(n * n);
	const { random, noise } = weather(1989);
	// A spill has a darker wet centre, a dry halo, and small drops beyond its edge.
	function drop(x, z, r, alpha) {
		const cx = n / 2 + x * unit,
			cy = n / 2 + z * unit;
		const a = r * unit,
			b = a * (0.44 + 0.5 * random());
		for (let j = Math.max(0, Math.floor(cy - 2 * b)); j < Math.min(n, cy + 2 * b); j++) {
			for (let i = Math.max(0, Math.floor(cx - 2 * a)); i < Math.min(n, cx + 2 * a); i++) {
				const d =
					Math.hypot((i - cx) / a, (j - cy) / b) +
					0.61 * noise(i / 12, j / 12) +
					0.32 * noise(i / 4, j / 4) +
					0.14 * random();
				const k = j * n + i;
				oil[k] = Math.max(
					oil[k],
					alpha * (0.35 * clamp(2 * (1.46 - d)) + 0.65 * clamp(9 * (1 - d)))
				);
			}
		}
	}
	function spill(x, z, r, alpha) {
		drop(x, z, r, alpha);
		for (let i = 0; i < 38; i++) {
			const a = random() * Math.PI * 2,
				d = (0.5 + random() * 1.8) * r;
			drop(
				x + Math.cos(a) * d,
				z + Math.sin(a) * d * 0.82,
				r * (i < 7 ? 0.24 + random() * 0.27 : 0.018 + random() ** 3 * 0.18),
				alpha * (0.6 + 0.4 * random())
			);
		}
	}
	for (const [x, z, r] of [
		[-2.16, 2.38, 0.29],
		[0.46, 2.6, 0.19],
		[2.67, 0.42, 0.26],
		[-3.14, -1.15, 0.42],
		[0.83, -2.16, 0.47],
		[3.32, -3.3, 0.32],
		[-0.7, 1.8, 0.13]
	])
		spill(x, z, r, 0.87);
	for (let i = 0; i < 106; i++)
		spill(
			random() * 19 - 9.5,
			random() * 19 - 9.5,
			0.04 + random() ** 2 * 0.44,
			0.2 + 0.55 * random()
		);
	for (let k = 0; k < n * n; k++) {
		const x = ((k % n) - n / 2) / unit,
			z = (Math.floor(k / n) - n / 2) / unit;
		const large = noise(x * 0.65, z * 0.65),
			mid = noise(x * 3, z * 3),
			fine = noise(x * 17, z * 17),
			grit = random() - 0.5;
		const dist = Math.max(Math.abs(x), Math.abs(z));
		const edge = clamp((dist - 8.3) / 5.3);
		// An uneven pool of light from the central strip lights falls off towards the bays.
		const light =
			1 -
			0.22 * edge -
			0.19 * clamp((dist - 1.8) / 6) +
			0.065 * Math.cos(1.42 * z) * clamp(1 - Math.abs(x) / 6);
		let value = 104 + large * 30 + mid * 22 + fine * 21 + grit * 30 + noise(x * 48, z * 48) * 22;
		// Old saw cuts, picked-out aggregate and one set of faded rubber tracks.
		const cut = Math.min(Math.abs(((x + 20.3) % 3.1) - 1.55), Math.abs(((z + 20) % 3.1) - 1.55));
		value -= clamp(1 - cut * 65 + fine * 0.45) * 47;
		// 1.526 m between wheel centres. Only the flat part of the tread touches the ground.
		const bend = x + 0.08 * z + 0.036 * z * z;
		const d = Math.abs(Math.abs(bend) - 0.763);
		const footprint = clamp((0.085 - d) * 84);
		value -= footprint * (15 + 16 * mid + 9 * Math.sin(d * 151)) * clamp(1 + z * 0.26);
		if (grit > 0.47) value -= 37;
		// Chipped ochre paint at the service bay edges.
		const dx = Math.abs(x) - 3.76;
		const stripe = Math.abs(dx) < 0.046 && Math.abs(z) < 6.4;
		const end = Math.abs(Math.abs(z) - 6.36) < 0.04 && dx < 0 && dx > -0.8;
		const paint = stripe || end ? clamp(0.65 + mid + fine + grit * 1.35) : 0;
		const stain = oil[k];
		const base = light * value * (1 - 0.72 * stain);
		stone[3 * k] = byte(base + paint * 49 + stain * 6);
		stone[3 * k + 1] = byte(base * 0.99 + paint * 13);
		stone[3 * k + 2] = byte(base * 0.96 - paint * 38 - stain * 7);
		rough[k] = byte(221 + mid * 27 + grit * 32 - 73 * stain);
	}
	const save = (data, channels, name, quality) =>
		sharp(data, { raw: { width: n, height: n, channels } })
			.webp({ quality })
			.toFile(fileURLToPath(new URL(name + '.webp', out)));
	await save(stone, 3, 'concrete', 84);
	await save(rough, 1, 'wear', 54);
}
