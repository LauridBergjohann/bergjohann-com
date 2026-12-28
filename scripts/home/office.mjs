// Run from the spatial-elements checkout to reuse the consumer desk and Joker.
import { copyFileSync } from 'node:fs';
import { Shape, ExtrudeGeometry } from 'three';
import { mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js';
import { screenBar } from './lamp.mjs';
import { bake } from './project.mjs';
import {
	sharp,
	io,
	showcase,
	out,
	tools,
	mergeDocuments,
	prune,
	unpartition,
	draco
} from './assets.mjs';
for (const file of [
	'desk-frame.glb',
	'poly_haven_studio.loghdr.webp',
	'black_walnut_veneer_01-diff.webp',
	'black_walnut_veneer_01-rough.webp',
	'black_walnut_veneer_01-nor_gl.webp'
])
	copyFileSync(showcase + 'hero/' + file, out + file);
copyFileSync(showcase + 'joker/joker-high.glb', out + 'joker.glb');
// Keep the whole computer in one placement, with the mouse on the left.
const doc = await io.read(showcase + 'hero/home-office.glb'),
	scene = doc.getRoot().listScenes()[0];
for (const [id, position, yaw] of [
	['logitech-ergo-k860', [0.09, 0, 0.14], -0.05],
	['logitech-m750', [-0.268, 0, 0.15], Math.PI + 0.14]
]) {
	const child = await io.read(showcase + id + '/' + id + '-low.glb');
	const map = mergeDocuments(doc, child);
	const other = map.get(child.getRoot().listScenes()[0]);
	const group = doc
		.createNode(id)
		.setTranslation(position)
		.setRotation([0, Math.sin(yaw / 2), 0, Math.cos(yaw / 2)]);
	for (const node of other.listChildren()) group.addChild(node);
	scene.addChild(group);
	other.dispose();
}
// Keep light and panel in a single camera- and hover-aware model.
const bar = screenBar();
const lampScene = mergeDocuments(doc, bar).get(bar.getRoot().listScenes()[0]);
for (const node of lampScene.listChildren()) scene.addChild(node);
lampScene.dispose();

// Sewn desk pad. Bake the keys and mouse into its fabric before raising
// them by the thickness of the pad. The outer shadow goes into the atlas.
const span = 0.692,
	depth = 0.3,
	z = 0.136,
	h = 0.0028,
	r = 0.014;
const w = 1200;
const alpha = await sharp(await bake(doc, w, 'felt', span, 0, 0, z))
	.extractChannel('alpha')
	.raw()
	.toBuffer();
const cloth = Buffer.alloc(w * w * 3);
let seed = 17;
for (let j = 0; j < w; j++)
	for (let i = 0; i < w; i++) {
		const x = Math.abs((i + 0.5) / w - 0.5) * span,
			y = Math.abs((j + 0.5) / w - 0.5) * span;
		const u = x - span / 2 + r,
			v = y - depth / 2 + r;
		const edge = r - Math.min(0, Math.max(u, v)) - Math.hypot(Math.max(0, u), Math.max(0, v));
		seed = (seed * 16807) % 2147483647;
		const fiber = (seed / 2147483647) * 23 - 12 + 3 * Math.sin((i + j) * 2);
		const seam =
			Math.abs(edge - 0.004) < 0.00073 ? (Math.floor((i + j) / 5) % 2 === 0 ? 34 : -8) : 0;
		const value = (edge < 0.0013 ? -16 : 0) + fiber + seam;
		const light = 1 - alpha[j * w + i] / 268;
		for (let k = 0; k < 3; k++) cloth[(j * w + i) * 3 + k] = ([81, 91, 89][k] + value) * light;
	}
const outline = new Shape(),
	a = span / 2,
	b = depth / 2;
outline
	.moveTo(-a + r, -b)
	.lineTo(a - r, -b)
	.quadraticCurveTo(a, -b, a, -b + r)
	.lineTo(a, b - r)
	.quadraticCurveTo(a, b, a - r, b)
	.lineTo(-a + r, b)
	.quadraticCurveTo(-a, b, -a, b - r)
	.lineTo(-a, -b + r)
	.quadraticCurveTo(-a, -b, -a + r, -b);
const geo = mergeVertices(
	new ExtrudeGeometry(outline, {
		depth: h - 0.001,
		curveSegments: 8,
		bevelSegments: 2,
		bevelSize: 0.0005,
		bevelThickness: 0.0005
	})
		.rotateX(-Math.PI / 2)
		.translate(0, 0.0005, z),
	1e-6
);
const { position, uv, normal } = geo.attributes;
for (let i = 0; i < position.count; i++)
	uv.setXY(i, 0.5 + position.getX(i) / span, 0.5 + (position.getZ(i) - z) / span);
const buf = doc.getRoot().listBuffers()[0];
const attr = (type, array) => doc.createAccessor().setBuffer(buf).setType(type).setArray(array);
const fabric = await sharp(cloth, { raw: { width: w, height: w, channels: 3 } })
	.jpeg({ quality: 92 })
	.toBuffer();
// Suppress the bright environment reflection that otherwise washes out
// the contact line on the dark, rough cloth.
const { KHRMaterialsSpecular } = tools('@gltf-transform/extensions');
const wool = doc.createExtension(KHRMaterialsSpecular).createSpecular().setSpecularFactor(0.085);
const material = doc
	.createMaterial('Felt')
	.setExtension('KHR_materials_specular', wool)
	.setBaseColorTexture(doc.createTexture().setMimeType('image/jpeg').setImage(fabric))
	.setRoughnessFactor(0.93)
	.setMetallicFactor(0);
const pad = doc
	.createPrimitive()
	.setMaterial(material)
	.setAttribute('POSITION', attr('VEC3', position.array))
	.setAttribute('NORMAL', attr('VEC3', normal.array))
	.setAttribute('TEXCOORD_0', attr('VEC2', uv.array))
	.setIndices(attr('SCALAR', geo.index.array));
for (const n of scene.listChildren()) {
	if (['logitech-ergo-k860', 'logitech-m750'].includes(n.getName())) {
		const [x, , z] = n.getTranslation();
		n.setTranslation([x, h, z]);
	}
}
scene.addChild(doc.createNode('Wool desk pad').setMesh(doc.createMesh().addPrimitive(pad)));
await doc.transform(prune(), unpartition(), draco({ quantizePosition: 15 }));
await io.write(out + 'office.glb', doc);
