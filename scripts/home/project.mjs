// Project the actual triangles from a distribution of light directions onto
// the tabletop. Each unscaled, local-space tile follows its placement at runtime.
import { Matrix4, Vector3 } from 'three';
import { sharp } from './assets.mjs';

const samples = 192;
// In a binary visibility buffer each occluder is counted once per sample,
// even on a closed mesh with many overlapping surfaces.
function triangle(width, mask, xy, i, j, k) {
	const x = xy[i],
		y = xy[i + 1],
		u = xy[j],
		v = xy[j + 1],
		s = xy[k],
		t = xy[k + 1];
	const first = Math.max(0, Math.ceil(Math.min(y, v, t)));
	const last = Math.min(width - 1, Math.floor(Math.max(y, v, t)));
	for (let row = first; row <= last; row++) {
		const a = y > row != v > row ? x + ((row - y) * (u - x)) / (v - y) : NaN;
		const b = v > row != t > row ? u + ((row - v) * (s - u)) / (t - v) : NaN;
		const c = t > row != y > row ? s + ((row - t) * (x - s)) / (y - t) : NaN;
		const left = Number.isNaN(a) ? c : a,
			right = Number.isNaN(b) ? c : b;
		const start = Math.max(0, Math.ceil(Math.min(left, right)));
		const end = Math.min(width - 1, Math.floor(Math.max(left, right)));
		if (end >= start) mask.fill(1, row * width + start, row * width + end + 1);
	}
}
export async function bake(doc, width, id, size, yaw, dx, dz, lighting = 'day') {
	const triangles = [],
		points = [];
	let floor = Infinity;
	doc
		.getRoot()
		.listScenes()[0]
		.traverse((node) => {
			const world = new Matrix4().fromArray(node.getWorldMatrix());
			const p = new Vector3();
			for (const part of node.getMesh()?.listPrimitives() ?? []) {
				const positions = part.getAttribute('POSITION');
				const base = points.length / 3;
				for (let i = 0; i < positions.getCount(); i++) {
					p.fromArray(positions.getElement(i, [])).applyMatrix4(world);
					points.push(p.x, p.y, p.z);
					floor = Math.min(floor, p.y);
				}
				const indices = part.getIndices().getArray();
				for (let j = 0; j < indices.length; j += 3) {
					const a = indices[j] + base,
						b = indices[j + 1] + base,
						c = indices[j + 2] + base;
					// Only the feet, pad and input devices touch the desk. In particular,
					// exclude the panel faces that straddle the height of the light.
					if (
						(id === 'office' || id === 'felt') &&
						Math.max(points[3 * a + 1], points[3 * b + 1], points[3 * c + 1]) > 0.065
					)
						continue;
					triangles.push(a * 2, b * 2, c * 2);
				}
			}
		});
	const xy = new Float32Array((points.length / 3) * 2);
	const mask = new Uint8Array(width * width),
		sum = new Uint16Array(width * width);
	const cos = Math.cos(yaw),
		sin = Math.sin(yaw);
	// Soft skylight reaches under the chassis from all sides. At night the
	// desk light and the shelf lamp also cast a directional shadow.
	const vehicle = id === 'california' || id === 'porsche';
	const contact = vehicle ? lighting === 'day' : ['office', 'bricks', 'ix', 'joker'].includes(id);
	const pad = id === 'felt';
	// Sample the contact footprint separately from light blocked by the body.
	// Heights are in each asset's native units, before the 1:24 placement.
	const clearance = { california: 0.14, porsche: 0.09, transmitter: 0.009 }[id];
	const feet = [];
	if (clearance) {
		for (let i = 0; i < triangles.length; i += 3) {
			const indices = triangles.slice(i, i + 3);
			if (indices.every((j) => points[1 + j * 1.5] - floor <= clearance)) feet.push(...indices);
		}
	}
	const [lampX, lampZ, lampWeight] = {
		porsche: [-1.29, 0.87, 4],
		transmitter: [-1.4, -0.09, 2],
		california: [1.33, 0.06, 2],
		gamepad: [-1.32, 1.09, 2],
		felt: [0, 0, 3]
	}[id] ?? [0, 0, 0];
	for (let sample = 0; sample < samples; sample++) {
		const a = sample * 2.39996323,
			u = (sample + 0.5) / samples;
		const lamp = !contact && sample % 10 < lampWeight,
			window = !contact && sample % 10 >= (pad ? 9 : 7);
		const radius = lamp
			? 0.36 * Math.sqrt(u)
			: window
				? 0.63 * Math.sqrt(u)
				: Math.sqrt(u / (1.06 - u));
		const sx = radius * Math.cos(a) + (lamp ? lampX : window ? 0.84 : 0);
		const sz = radius * Math.sin(a) + (lamp ? lampZ : window ? 0.32 : 0);
		const bar = lamp && pad;
		const lightX = 0.052 + 0.22 * Math.cos(a);
		const lightZ = -0.198 - 0.007 * Math.sin(a);
		for (let i = 0, j = 0; i < points.length; i += 3, j += 2) {
			const y = points[i + 1] - floor;
			// The dark contact core follows the footprint. Let only the direct
			// light cast the long shadow of the arched palm rest on the felt.
			const height = contact
				? Math.min(y, size * (vehicle ? 0.064 : 0.028))
				: pad && !lamp && !window
					? Math.min(y, 0.0035)
					: y;
			if (bar && y > 0.065) continue;
			const rayX = bar ? (points[i] - lightX) / (0.425 - y) : sx;
			const rayZ = bar ? (points[i + 2] - lightZ) / (0.425 - y) : sz;
			xy[j] =
				width *
				(0.5 +
					(points[i] + rayX * height * cos - rayZ * height * sin - dx * cos + dz * sin) / size);
			xy[j + 1] =
				width *
				(0.5 + (points[i + 2] + height * (rayX * sin + rayZ * cos) - dx * sin - dz * cos) / size);
		}
		mask.fill(0);
		// Sample the body often enough to leave a soft pool between the tyres.
		// The separate wheel pass anchors the tread at the exact contact points.
		const treadOnly =
			contact && vehicle
				? sample % 10 >= (id === 'porsche' ? 8 : 7)
				: !lamp && !window && sample % 10 >= 3;
		const faces = feet.length && treadOnly ? feet : triangles;
		for (let i = 0; i < faces.length; i += 3)
			triangle(width, mask, xy, faces[i], faces[i + 1], faces[i + 2]);
		for (let i = 0; i < mask.length; i++) sum[i] += mask[i];
	}
	// Keep a tight umbra and add a wider penumbra where light bounces
	// back from the wood. Flat edges (paper, wrench, felt) need both.
	const coverage = Buffer.from(sum.map((n) => Math.round((255 * n) / samples)));
	const raw = { width, height: width, channels: 1 };
	const softness =
		{
			felt: 0.0025,
			office: 0.006,
			bricks: 0.017,
			joker: 0.004,
			ix: 0.002,
			transmitter: 0.012,
			california: 0.015,
			porsche: contact ? 0.023 : 0.011
		}[id] ?? 0.026;
	const diffuse = await sharp(coverage, { raw })
		.blur(width * softness)
		.greyscale()
		.raw()
		.toBuffer();
	const bytes = Buffer.alloc(width * width * 4);
	for (let y = 0; y < width; y++)
		for (let x = 0; x < width; x++) {
			const n = y * width + x;
			const fade = Math.min(1, x / 27, y / 27, (width - 1 - x) / 27, (width - 1 - y) / 27);
			// Keep the cast shadow lighter than the contact edge on fabric.
			const light = pad
				? (1 - 0.84 * (coverage[n] / 255) ** 1.5) * (1 - (0.2 * diffuse[n]) / 255)
				: vehicle && contact
					? (1 - 0.92 * (coverage[n] / 255) ** (id === 'porsche' ? 1.02 : 1.32)) *
						(1 - (0.6 * diffuse[n]) / 255)
					: id === 'porsche'
						? (1 - 0.95 * (coverage[n] / 255) ** 0.86) * (1 - (0.65 * diffuse[n]) / 255)
						: clearance || id === 'ix' || id === 'joker'
							? (1 - 0.89 * (coverage[n] / 255) ** 1.18) * (1 - (0.35 * diffuse[n]) / 255)
							: (1 - (0.95 * coverage[n]) / 255) ** 1.45 * (1 - (0.65 * diffuse[n]) / 255);
			bytes[4 * n + 3] = Math.round(255 * fade * (1 - light));
		}
	console.log(id, triangles.length / 3);
	return sharp(bytes, { raw: { width, height: width, channels: 4 } })
		.blur(1.05)
		.png()
		.toBuffer();
}
