// Run from the spatial-elements checkout after generating the desk models.
import { io, out, sharp } from './assets.mjs';
import { writeFileSync } from 'node:fs';
import { bake } from './project.mjs';
// Keep the two rows of shadow tiles within a 4096 px texture.
const width = 448;
const tiles = {
	office: [0.99, 0, 0.038, -0.025],
	// Match the six-metre contact plane carried through the garage flight.
	california: [6, -1.12],
	porsche: [7, 1.01],
	joker: [0.245, 0.13],
	gamepad: [0.273, 0.24],
	bricks: [0.193, -0.27],
	ix: [0.407, -0.14],
	transmitter: [0.36, 0]
};

const metadata = {},
	layers = [];
for (const [id, [size, bakedYaw, x = 0, z = 0]] of Object.entries(tiles)) {
	const file = id === 'california' ? '../workshop/california' : id;
	const doc = await io.read(out + file + '.glb');
	const index = Object.keys(metadata).length;
	metadata[id] = { index, size, bakedYaw, offset: [x, z] };
	const day = await bake(doc, width, id, size, bakedYaw, x, z);
	const night = ['california', 'porsche'].includes(id)
		? await bake(doc, width, id, size, bakedYaw, x, z, 'night')
		: day;
	layers.push(
		{ input: day, left: index * width, top: 0 },
		{ input: night, left: index * width, top: width }
	);
	if (id === 'porsche')
		await sharp(night)
			.webp({ lossless: true })
			.toFile(out + 'podium-shadow.webp');
}
// One shared shadow under all three prints. Keep the soft fringe outside
// the selectable model so highlighting follows the wood, including in portrait.
const shadow = Buffer.alloc(width * width * 4);
for (let y = 0; y < width; y++) {
	for (let x = 0; x < width; x++) {
		const u = ((x + 0.5) / width - 0.5) * 700;
		const v = ((y + 0.5) / width - 0.5) * 700;
		const distance = (x, y) =>
			Math.hypot(Math.max(0, Math.abs(x) - 280), Math.max(0, Math.abs(y) - 175));
		const contact = 0.47 * Math.exp(-distance(u, v) / 5);
		const penumbra = 0.38 * Math.exp(-(distance(u - 6, v - 11) ** 2) / 470);
		shadow[4 * (y * width + x) + 3] = Math.round(255 * (contact + penumbra));
	}
}
metadata.frame = { index: Object.keys(metadata).length, size: 0.7, bakedYaw: 0, offset: [0, 0] };
for (const top of [0, width])
	layers.push({
		input: shadow,
		raw: { width, height: width, channels: 4 },
		left: metadata.frame.index * width,
		top
	});
await sharp({
	create: {
		width: width * Object.keys(metadata).length,
		height: width * 2,
		channels: 4,
		background: '#00000000'
	}
})
	.composite(layers)
	.webp({ lossless: true })
	.toFile(out + 'shadows.webp');
writeFileSync(
	new URL('../../src/lib/desk-shadows.json', import.meta.url),
	JSON.stringify(metadata, null, '\t') + '\n'
);
