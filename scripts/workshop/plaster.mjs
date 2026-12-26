import { createRequire } from 'node:module';
import { resolve } from 'node:path';
import { texture } from '../model-making/geometry.mjs';
import { byte, clamp, weather } from './floor.mjs';

const sharp = createRequire(resolve('package.json'))('sharp');

// One continuous elevation in metres. Wear is concentrated around the plinth,
// trolley handles and fixings. Keep the centre of each painted bay quiet.
export async function plaster() {
	const width = 3072,
		height = 1696;
	const data = Buffer.alloc(width * height * 3);
	const { noise, random } = weather(791);
	const scale = width / 21.3;
	for (let j = 0; j < height; j++) {
		const y = 11.75 * (1 - j / height);
		for (let i = 0; i < width; i++) {
			const x = i / scale;
			const broad = noise(1.7 * x, 1.4 * y);
			const render = noise(13 * x, 13 * y);
			const grit = random() - 0.5;
			const base = y < 1.57 + render * 0.006;
			const stripe = y > 1.57 && y < 1.655;
			const column = Math.abs(((x + 2.1) % 5.1) - 2.55);
			const atFoot = clamp(1 - y / 0.85);
			const scuff = clamp(1 - Math.abs(y - 0.91) * 4);
			const soiling = clamp(noise(3 * x, 11 * y) + 0.4 * render + 0.14);
			const soot = (atFoot * 30 + scuff * 23 + 4) * soiling;
			const dust = clamp(noise(24 * x, y * 1.1) + 0.35 * broad) * clamp(1 - column / 0.48);
			const value =
				(stripe ? 53 : base ? 112 : 218) + 10 * broad + 7 * render + grit * 13 - soot - 16 * dust;
			// Ambient occlusion at beam flanges and a soft wash below the light rails.
			const brightness =
				(1 - 0.19 * clamp(1 - column / 0.49) ** 2) *
				(1 - 0.28 * clamp(1 - y / 0.76)) *
				(1 - 0.29 * clamp((y - 5.0) / 0.88)) *
				(1 + 0.09 * clamp(1 - Math.abs(y - 4.9) * 0.63) * clamp(column / 1.5));
			const k = 3 * (j * width + i);
			data[k] = byte((value + (base ? -7 : 3)) * brightness);
			data[k + 1] = byte((value + (stripe ? 39 : base ? 1 : 2)) * brightness);
			data[k + 2] = byte((value + (stripe ? 58 : base ? 6 : -4)) * brightness);
		}
	}
	function mark(x, y, delta) {
		const col = Math.round(x * scale),
			row = height - Math.round(y * scale);
		if (col < 0 || col >= width || row < 0 || row >= height) return;
		const k = 3 * (row * width + col);
		for (let c = 0; c < 3; c++) data[k + c] = byte(data[k + c] + delta);
	}
	// Very fine branched shrinkage cracks, with a bright lip on the plaster.
	function crack(x, y, length, heading, branch = false) {
		let angle = heading;
		for (let i = 0; i < length; i++) {
			angle += 0.19 * (heading - angle) + 0.94 * (random() - 0.5);
			x += Math.cos(angle) / scale;
			y += Math.sin(angle) / scale;
			const strength = (1 - i / length) ** 0.6;
			mark(x + 1 / scale, y, 12 * strength);
			mark(x, y, -(branch ? 26 : 44) * strength);
			if (!branch && random() < 0.027)
				crack(x, y, (length - i) * 0.34, angle + (random() < 0.5 ? -1 : 1), true);
		}
	}
	for (const [x, y, a] of [
		[0.56, 4.7, -0.83],
		[2.12, 2.25, 1.2],
		[4.4, 3.8, -1.7],
		[6.1, 2.53, -1.1],
		[10.45, 3.9, -2.36],
		[15.48, 4.91, -1.98],
		[19.9, 2.5, -0.7],
		[20.7, 5.7, -2.06]
	])
		crack(x, y, 60 + random() * 104, a);
	for (let n = 0; n < 100; n++) {
		const x = 21.3 * random(),
			y = n % 3 === 0 ? 1.53 + 0.21 * (random() - 0.5) : 0.1 + 1.23 * random();
		const w = 1 + random() ** 3 * 16,
			h = 1 + random() * w * 0.48;
		for (let i = -Math.ceil(w); i <= w; i++)
			for (let j = -Math.ceil(h); j <= h; j++) {
				const falloff = 1 - Math.hypot(i / w, j / h) + 0.56 * noise(0.37 * i + x, 0.42 * j + y);
				if (falloff < 0.17) continue;
				mark(x + i / scale, y + j / scale, falloff < 0.34 ? -33 : 24 + random() * 39);
			}
	}
	texture(
		'plaster',
		await sharp(data, { raw: { width, height, channels: 3 } })
			.jpeg({ quality: 87 })
			.toBuffer(),
		'image/jpeg'
	);
}

// Diffusing panes still show broad silhouettes outside, a little runoff at
// the gasket and broken reflections of the long overhead lights.
export async function glazing() {
	const width = 1024,
		height = 544;
	const data = Buffer.alloc(width * height * 3);
	const { noise, random } = weather(37);
	for (let j = 0; j < height; j++)
		for (let i = 0; i < width; i++) {
			const x = i / width,
				y = 1 - j / height;
			const panel = Math.min(4, Math.floor(x * 5));
			const edge = Math.min(Math.abs(((x * 5) % 1) - 0.5), 0.5);
			const seal = 1 - clamp(Math.min(y, 1 - y, 0.5 - edge) * 20);
			const cloud = noise(7 * x, 4 * y) + noise(15 * x, 6 * y) * 0.46;
			const crown =
				0.185 +
				0.24 * noise(4 * x, 0.3) +
				0.15 * noise(20 * x, 11 * y) +
				0.081 * noise(47 * x, 30 * y);
			const trees = clamp(0.5 + (crown - y) * 5);
			const drip = clamp(noise(162 * x, y * 2.7) + 0.32 * noise(389 * x, y));
			const reflection =
				Math.exp(-(((y - 0.54 - 0.18 * x) / 0.014) ** 2)) * clamp(1.8 - Math.abs(x - 0.43) * 5);
			const value =
				144 +
				35 * y +
				cloud * 13 +
				2.7 * panel -
				20 * seal -
				5 * drip -
				48 * trees +
				16 * reflection +
				7 * Math.cos(x * 9 + y * 0.93) +
				6 * (random() - 0.5);
			const k = 3 * (j * width + i);
			data[k] = byte(value - 15);
			data[k + 1] = byte(value + 5);
			data[k + 2] = byte(value + 15 - 15 * trees);
		}
	texture(
		'glazing',
		await sharp(data, { raw: { width, height, channels: 3 } })
			.jpeg({ quality: 85 })
			.toBuffer(),
		'image/jpeg'
	);
}
