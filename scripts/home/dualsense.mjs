// Run from the tools checkout, passing the directory extracted from Obj.rar.
// The purchased originals stay outside the deployed assets.
import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { CircleGeometry, RingGeometry, Shape, ShapeGeometry } from 'three';
import { OBJLoader } from 'three/addons/loaders/OBJLoader.js';
import { mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js';
import { MeshoptSimplifier } from 'meshoptimizer';
import { add, save, texture } from '../model-making/geometry.mjs';
import { sharp, simplifyPrimitive } from './assets.mjs';

const directory = process.argv[2];
if (!directory) throw new Error('Provide the folder containing DualSense.obj and both maps.');
const source = await readFile(join(directory, 'DualSense.obj'), 'utf8');
const model = new OBJLoader().parse(source);
const body = mergeVertices(model.getObjectByName('DualSense').geometry, 1e-5);
// 3ds Max exported centimetres, +Y faces out of the pegboard. Keep the
// physical 161 mm width and map the OBJ texture origin to the glTF origin.
body.scale(10, 10, 10);
const { uv } = body.attributes;
for (let i = 0; i < uv.count; i++) uv.setY(i, 1 - uv.getY(i));

const webMap = (suffix, size, quality) =>
	sharp(join(directory, 'DualSense_' + suffix + '.png'))
		.removeAlpha()
		.resize(size)
		.webp({ quality })
		.toBuffer();
texture('DualSense', await webMap('D', 1024, 92), 'image/webp');
// Tint the supplied albedo in linear space, keeping the original rubber,
// microtexture and varying brightness of the two halves.
add(body, '#323337', 'DualSense');

// Printed caps in the tangent plane of the four slightly domed buttons.
// Keep the coloured ink independent of the body LOD and its mipmaps.
const cross = new Shape()
	.moveTo(-1, -4)
	.lineTo(1, -4)
	.lineTo(1, -1)
	.lineTo(4, -1)
	.lineTo(4, 1)
	.lineTo(1, 1)
	.lineTo(1, 4)
	.lineTo(-1, 4)
	.lineTo(-1, 1)
	.lineTo(-4, 1)
	.lineTo(-4, -1)
	.lineTo(-1, -1)
	.closePath();
for (const [x, y, z, tilt, icon, ink] of [
	[49.34, 44.38, -12.18, 0.023, new ShapeGeometry(cross).rotateZ(Math.PI / 4), '#569cff'],
	[37.68, 43.2, -23.85, 0.08, new RingGeometry(2.56, 4.87, 4, 1, Math.PI / 4), '#ff84c4'],
	[49.3, 42.22, -35.58, 0.1, new RingGeometry(2.03, 4.93, 3, 1, Math.PI / 2), '#35ecc1'],
	[61.08, 43, -23.91, 0.103, new RingGeometry(2.45, 4.18, 24), '#ff5157']
]) {
	// The outer (circle) cap also slopes down towards the right grip.
	const pose = (g, offset) =>
		g
			.rotateX(-Math.PI / 2 - tilt)
			.rotateZ(x > 55 ? -0.094 : 0)
			.translate(x, y + offset, z);
	add(pose(new CircleGeometry(4.96, 24), 0), '#16161a', 'ink');
	add(pose(icon, 0.07), ink, 'ink');
}
await MeshoptSimplifier.ready;
await save('gamepad', new URL('../../static/assets/home/', import.meta.url), {
	finishes: { DualSense: [0.02, 0.68] },
	cull: ['DualSense', 'ink'],
	unlit: ['ink'],
	async bake(doc) {
		const part = doc.getRoot().listMeshes()[0].listPrimitives()[0];
		simplifyPrimitive(part, { simplifier: MeshoptSimplifier, ratio: 0.43, error: 0.006 });
		const normal = doc
			.createTexture('Fine grip and key detail')
			.setImage(await webMap('NM', 512, 82))
			.setMimeType('image/webp');
		part.getMaterial().setNormalTexture(normal).setNormalScale(0.7);
	}
});
