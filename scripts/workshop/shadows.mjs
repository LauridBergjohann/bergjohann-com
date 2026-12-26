// Project the finished meshes into their own horizontal frame. The stage moves
// each tile with its model, including during the desk and detail flights.
import { createRequire } from 'node:module';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const tool = createRequire(resolve('package.json'));
const sharp = tool('sharp');
const { NodeIO } = tool('@gltf-transform/core');
const { ALL_EXTENSIONS } = tool('@gltf-transform/extensions');
const size = 768;

// Fill the union, not the sum, of the projected triangles. An axle behind
// a door should never make that door's shadow twice as dark.
function raster(mask, p, a, b, c) {
	const ax = p[a],
		ay = p[a + 1],
		bx = p[b],
		by = p[b + 1],
		cx = p[c],
		cy = p[c + 1];
	const bottom = Math.max(0, Math.ceil(Math.min(ay, by, cy)));
	const top = Math.min(size, Math.max(ay, by, cy));
	for (let y = bottom; y < top; y++) {
		const ab = ay > y !== by > y;
		const bc = by > y !== cy > y;
		const ac = ax + ((cx - ax) * (y - ay)) / (cy - ay);
		const u = ab ? ax + ((bx - ax) * (y - ay)) / (by - ay) : ac;
		const v = bc ? bx + ((cx - bx) * (y - by)) / (cy - by) : ac;
		const start = Math.max(0, Math.ceil(Math.min(u, v)));
		const end = Math.min(size, Math.ceil(Math.max(u, v)));
		if (end > start) mask.fill(255, y * size + start, y * size + end);
	}
}

async function silhouette(io, out, file, span, yaw, lift = 0) {
	const doc = await io.read(fileURLToPath(new URL(file + '.glb', out)));
	const parts = doc
		.getRoot()
		.listMeshes()
		.flatMap((m) => m.listPrimitives())
		.filter((prim) => prim.getMaterial().getAlphaMode() !== 'BLEND')
		.map((prim) => ({
			xyz: prim.getAttribute('POSITION').getArray(),
			indices: prim.getIndices().getArray()
		}));
	const minY = Math.min(
		...parts.map(({ xyz }) => {
			let min = Infinity;
			for (let j = 1; j < xyz.length; j += 3) min = Math.min(min, xyz[j]);
			return min;
		})
	);
	const xy = new Float32Array(2 * Math.max(...parts.map((part) => part.xyz.length / 3)));
	const mask = Buffer.alloc(size * size);
	// Inverse placement rotation of the key light's floor projection.
	const u = 0.5 * Math.cos(yaw) + 0.367 * Math.sin(yaw);
	const v = 0.5 * Math.sin(yaw) - 0.367 * Math.cos(yaw);
	for (const { xyz, indices } of parts) {
		for (let j = 0, k = 0; j < xyz.length; j += 3) {
			const y = xyz[j + 1] - minY + lift;
			xy[k++] = size * (0.5 + (xyz[j] + y * u) / span);
			xy[k++] = size * (0.5 + (xyz[j + 2] + y * v) / span);
		}
		for (let j = 0; j < indices.length; j += 3)
			raster(mask, xy, 2 * indices[j], 2 * indices[j + 1], 2 * indices[j + 2]);
	}
	return mask;
}

export async function shadows(out) {
	const io = new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({
		'draco3d.decoder': await tool('draco3dgltf').createDecoderModule()
	});
	const atlas = Buffer.alloc(size * size * 2 * 4);
	async function tile(index, span, mask, softness, contact) {
		const raw = { width: size, height: size, channels: 1 };
		const penumbra = await sharp(mask, { raw })
			.blur((softness * size) / span)
			.greyscale()
			.raw()
			.toBuffer();
		for (let i = 0; i < mask.length; i++) {
			const x = i % size,
				y = Math.floor(i / size);
			const ao = contact((x / size - 0.5) * span, (y / size - 0.5) * span);
			const shadow = (0.245 * penumbra[i]) / 255;
			atlas[4 * ((2 * y + index) * size + x) + 3] = Math.round(255 * (ao + (1 - ao) * shadow));
		}
	}
	await tile(0, 8, await silhouette(io, out, 'california', 8, -0.85), 0.065, (x, z) => {
		const d = Math.hypot(Math.max(0, Math.abs(x) - 0.54), Math.max(0, Math.abs(z) - 1.75));
		const tyre = Math.hypot(
			Math.max(0, Math.abs(Math.abs(x) - 0.763) - 0.07),
			Math.min(Math.abs(z - 1.103), Math.abs(z + 1.355))
		);
		return Math.min(0.96, 0.59 * Math.exp(-5 * d * d) + 0.59 * Math.exp(-204 * tyre * tyre));
	});
	const cart = await silhouette(io, out, 'cart', 2.4, -0.36);
	const chest = await silhouette(io, out, 'toolbox', 2.4, -0.36, 0.907);
	for (let i = 0; i < cart.length; i++) cart[i] |= chest[i];
	await tile(1, 2.4, cart, 0.037, (x, z) => {
		const d = Math.hypot(Math.max(0, Math.abs(x) - 0.27), Math.max(0, Math.abs(z) - 0.14));
		const wheel = Math.hypot(Math.abs(x) - 0.318, Math.abs(z) - 0.186);
		return Math.min(0.96, 0.48 * Math.exp(-29 * d * d) + 0.68 * Math.exp(-1300 * wheel * wheel));
	});
	await sharp(atlas, { raw: { width: 2 * size, height: size, channels: 4 } })
		.webp({ lossless: true })
		.toFile(fileURLToPath(new URL('shade.webp', out)));
}
