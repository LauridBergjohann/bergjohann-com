// A distant blue-hour tree line, seen through the actual window opening.
// Keep it well behind the recess to preserve parallax when orbiting.
import { tools, io, sharp, draco, out } from './assets.mjs';
const { Document } = tools('@gltf-transform/core');
const { KHRMaterialsUnlit } = tools('@gltf-transform/extensions');
const doc = new Document(),
	buffer = doc.createBuffer();
const W = 3072,
	H = 1280,
	pixels = Buffer.alloc(W * H * 3);
let seed = 4;
const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const stops = [
	[0, 46, 74, 108],
	[205, 101, 135, 169],
	[278, 162, 168, 181],
	[329, 245, 183, 141],
	[410, 90, 97, 125],
	[640, 53, 70, 83]
];
for (let y = 0; y < H; y++) {
	const upper = stops.findIndex((s) => s[0] > y / 2);
	const a = stops[upper - 1],
		b = stops[upper],
		t = (y / 2 - a[0]) / (b[0] - a[0]);
	for (let x = 0; x < W; x++) {
		const clouds =
			Math.sin(y / 22 + Math.sin(x / 180) * 0.79) * 3 + Math.sin(y / 6 + Math.sin(x / 240)) * 1.6;
		for (let c = 0; c < 3; c++)
			pixels[(y * W + x) * 3 + c] = a[c + 1] * (1 - t) + b[c + 1] * t + clouds;
	}
}
for (const [i, tone] of [
	[97, 106, 131],
	[55, 75, 92],
	[28, 49, 60],
	[15, 34, 41]
].entries()) {
	// Staggered treetops keep the ridge line detailed through the window
	// at the hero's full resolution, even on high-density screens.
	const base = new Int16Array(W);
	let noise = 0;
	for (let x = 0; x < W; x++) {
		noise = 0.99 * noise + (random() - 0.5) * (i + 1);
		base[x] =
			634 +
			i * 77 +
			Math.sin(x * 0.0105 + i * 1.6) * 23 +
			46 * Math.sin(x * 0.0035 + i * 2) +
			noise;
		for (let y = base[x]; y < H; y++) {
			const haze = Math.max(0, y - base[x]) * (i === 3 ? -0.018 : 0.17);
			const v = 3 * random() + haze;
			for (let c = 0; c < 3; c++) pixels[3 * (y * W + x) + c] = Math.max(0, tone[c] + v);
		}
		if (i > 0 && i < 3 && x > 1 && random() < 0.037) {
			const py = Math.round(base[x] + random() * 64);
			for (let j = 0; j < 2; j++)
				for (let k = 0; k < 3; k++) pixels.set([255, 196, 116], 3 * ((py + j) * W + x - k));
		}
	}
	for (let x = 0; x < W; x += 1 + Math.floor(random() * (1 + i * i * 0.46))) {
		const height = Math.round((0.25 + random()) * (3 + i * i * 6));
		const brightness = 0.74 + 0.41 * random();
		for (let j = 0; j < height + 6; j++) {
			const spread = j * (0.09 + 0.13 * random()) * (1 - 0.38 * ((j * 0.183) % 1));
			const y = base[x] - height + j;
			for (let xx = Math.max(0, Math.ceil(x - spread)); xx <= Math.min(W - 1, x + spread); xx++) {
				const shade = brightness + random() * 0.08;
				for (let c = 0; c < 3; c++) pixels[3 * (y * W + xx) + c] = tone[c] * shade;
			}
		}
	}
}
const bytes = await sharp(pixels, { raw: { width: W, height: H, channels: 3 } })
	.blur(0.53)
	.jpeg({ quality: 94 })
	.toBuffer();
const tex = doc.createTexture().setImage(bytes).setMimeType('image/jpeg');
const mat = doc
	.createMaterial('dusk')
	.setExtension('KHR_materials_unlit', doc.createExtension(KHRMaterialsUnlit).createUnlit())
	.setBaseColorTexture(tex);
const attr = (type, array) => doc.createAccessor().setBuffer(buffer).setType(type).setArray(array);
const quad = doc
	.createPrimitive()
	.setMaterial(mat)
	.setAttribute(
		'POSITION',
		attr('VEC3', new Float32Array([-10, -2.05, -5, 2, -2.05, -5, 2, 2.95, -5, -10, 2.95, -5]))
	)
	.setAttribute('TEXCOORD_0', attr('VEC2', new Float32Array([0, 1, 1, 1, 1, 0, 0, 0])))
	.setIndices(attr('SCALAR', new Uint16Array([0, 1, 2, 0, 2, 3])));
doc.createScene().addChild(doc.createNode().setMesh(doc.createMesh().addPrimitive(quad)));
await doc.transform(draco());
await io.write(out + 'dusk.glb', doc);
