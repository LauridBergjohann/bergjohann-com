// Dimensions are millimetres. Run from the Spatial Elements checkout (offline glTF tools):
// node ../bergjohann-com/scripts/model-making/build.mjs
import * as T from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries, mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js';
import { createRequire } from 'node:module';
import { resolve } from 'node:path';
import { mkdirSync, writeFileSync } from 'node:fs';
const tool = createRequire(resolve('package.json'));
const { Document, NodeIO } = tool('@gltf-transform/core');
const {
	KHRMaterialsUnlit,
	EXTTextureWebP,
	KHRDracoMeshCompression,
	KHRLightsPunctual,
	KHRMaterialsSpecular,
	Light
} = tool('@gltf-transform/extensions');
const { draco } = tool('@gltf-transform/functions');
const io = new NodeIO()
	.registerExtensions([
		KHRMaterialsUnlit,
		EXTTextureWebP,
		KHRDracoMeshCompression,
		KHRLightsPunctual,
		KHRMaterialsSpecular
	])
	.registerDependencies({ 'draco3d.encoder': await tool('draco3dgltf').createEncoderModule() });
const out = new URL('../../static/assets/model-making/', import.meta.url);
mkdirSync(out, { recursive: true });
export const pi = Math.PI,
	v = (p) => new T.Vector3(...p),
	silver = '#d4d8da',
	black = '#141922',
	steel = '#828e98',
	ivory = '#ffefd6';
const groups = new Map();
let basis = new T.Matrix4();
export function at(p, rotation, fn) {
	const saved = basis;
	basis = saved
		.clone()
		.multiply(new T.Matrix4().makeRotationFromEuler(new T.Euler(...rotation)).setPosition(...p));
	fn();
	basis = saved;
}
export function add(g, c, mat = 'paint', opacity = 1) {
	const contact = mat === 'contact';
	const haze = mat === 'haze';
	const translucent = contact || haze || mat === 'pool';
	g.applyMatrix4(basis);
	if (!contact && !haze && !textures.has(mat)) g.deleteAttribute('uv');
	if (!g.index) g = mergeVertices(g, 0.00001);
	const n = g.getAttribute('position').count,
		col = new T.Color(c),
		rgb = new Uint8Array((translucent ? 4 : 3) * n);
	if (haze) {
		for (let i = 0; i < n; i++)
			rgb[4 * i + 3] = Math.round(255 * opacity * g.attributes.uv.getY(i) ** 2);
	} else if (contact) {
		for (let i = 0; i < n; i++)
			rgb[4 * i + 3] = Math.round(
				155 *
					Math.pow(
						Math.max(
							0,
							1 - Math.hypot(g.attributes.uv.getX(i) - 0.5, g.attributes.uv.getY(i) - 0.5) * 2
						),
						1.25
					)
			);
	} else if (!translucent)
		for (let i = 0; i < n; i++)
			rgb.set([col.r * 255 + 0.5, col.g * 255 + 0.5, col.b * 255 + 0.5], 3 * i);
	g.setAttribute('color', new T.BufferAttribute(rgb, translucent ? 4 : 3, true));
	if (!groups.has(mat)) groups.set(mat, []);
	groups.get(mat).push(g);
}
export function box(p, [w, h, d], c, r = 0, m) {
	add(
		(r ? new RoundedBoxGeometry(w, h, d, 1, r) : new T.BoxGeometry(w, h, d)).translate(...p),
		c,
		m
	);
}
export function rod(a, b, r, c, m = 'paint', n = 16, rt = r) {
	const a0 = v(a),
		b0 = v(b),
		axis = b0.clone().sub(a0);
	const geo = new T.CylinderGeometry(rt, r, axis.length(), n);
	geo.applyQuaternion(
		new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 1, 0), axis.normalize())
	);
	add(geo.translate(...a0.lerp(b0, 0.5).toArray()), c, m);
}
export function ball(p, [x, y, z], c, m) {
	add(new T.SphereGeometry(1, 16, 10).scale(x, y, z).translate(...p), c, m);
}
export function wire(points, r, c, m = 'paint', curved = false) {
	if (!curved) {
		for (let i = 1; i < points.length; i++) rod(points[i - 1], points[i], r, c, m, 8);
		return;
	}
	add(new T.TubeGeometry(new T.CatmullRomCurve3(points.map(v)), points.length * 5, r, 8), c, m);
}
export function sheet(rows, c, m = 'paint', normals) {
	const g = new T.BufferGeometry(),
		idx = [],
		n = rows[0].length;
	rows.forEach((row, i) =>
		row.forEach((_, j) => {
			if (!i || !j) return;
			const a = i * n + j;
			idx.push(a - n - 1, a - 1, a, a - n - 1, a, a - n);
		})
	);
	g.setAttribute('position', new T.Float32BufferAttribute(rows.flat(2), 3));
	g.setIndex(idx);
	if (normals) g.setAttribute('normal', new T.Float32BufferAttribute(normals, 3));
	else g.computeVertexNormals();
	add(g, c, m);
}
export function ring(p, R, r, c, m = 'metal', angle = 0, arc = 2 * pi) {
	add(new T.TorusGeometry(R, r, 8, 36, arc).rotateZ(angle).translate(...p), c, m);
}
export function contact(x, z, w, d) {
	add(new T.PlaneGeometry(w, d, 12, 12).rotateX(-pi / 2).translate(x, 0.4, z), 0, 'contact');
}
const textures = new Map();
export function texture(key, bytes, mime = 'image/png', minFilter) {
	textures.set(key, { bytes, mime, minFilter });
}
// Assemble in memory when a prop is part of a larger, shared placement.
export function assemble(
	name,
	{
		spots = [],
		gain = 1,
		credits,
		emissive = {},
		paper = {},
		finishes = {},
		unlit = [],
		cull = []
	} = {}
) {
	const doc = new Document(),
		buffer = doc.createBuffer(),
		mesh = doc.createMesh(name);
	if (credits) doc.getRoot().getAsset().extras = credits;
	const scene = doc.createScene().addChild(doc.createNode(name).setMesh(mesh));
	if (spots.length) {
		const lights = doc.createExtension(KHRLightsPunctual);
		for (const { position, intensity, angle, color, tilt = 0 } of spots) {
			const spot = lights
				.createLight()
				.setType(Light.Type.SPOT)
				.setColor(new T.Color(color).toArray())
				.setIntensity(intensity)
				.setInnerConeAngle(angle * 0.45)
				.setOuterConeAngle(angle);
			// glTF luminaires face down local -Z. Tilt towards the back of the bench.
			const rotation = new T.Quaternion().setFromAxisAngle(new T.Vector3(1, 0, 0), -pi / 2 + tilt);
			// Extend the local aiming axis so the direction is stable when the stage
			// clones the light target separately and scales the room for portrait.
			scene.addChild(
				doc
					.createNode('spot')
					.setTranslation(position.map((n) => n * 0.001))
					.setRotation(rotation.toArray())
					.setScale([1, 1, 100])
					.setExtension('KHR_lights_punctual', spot)
			);
		}
	}
	const stream = (type, a) => doc.createAccessor().setBuffer(buffer).setType(type).setArray(a);
	let tris = 0;
	for (const [key, geos] of groups) {
		const g = mergeGeometries(geos);
		g.scale(0.001, 0.001, 0.001);
		const [metal, rough, alpha = 1] = finishes[key] ??
			{
				enamel: [0.18, 0.27],
				gelcoat: [0.05, 0.36],
				tint: [0.28, 0.16, 0.79],
				smoked: [0.18, 0.21, 0.88],
				clear: [0.12, 0.1, 0.41],
				alloy: [0.58, 0.28],
				light: [0, 0.45],
				contact: [0, 1, 0.97],
				haze: [0, 1, 0.2],
				metal: [0.86, 0.24],
				rubber: [0, 0.8],
				glass: [0.22, 0.13, 0.42],
				lacquer: [0.23, 0.22],
				paint: [0.06, 0.48],
				wood: [0, 0.69],
				lens: [0.32, 0.16]
			}[key] ?? [0.07, 0.42];
		const mat = doc
			.createMaterial(key)
			.setRoughnessFactor(rough)
			.setMetallicFactor(metal)
			.setDoubleSided(!cull.includes(key));
		if (alpha < 1) mat.setAlphaMode('BLEND').setBaseColorFactor([1, 1, 1, alpha]);
		if (key === 'light') mat.setEmissiveFactor(emissive.light ?? [1, 0.91, 0.72]);
		else if (key === 'haze') mat.setEmissiveFactor([1, 0.66, 0.28]);
		else if (gain !== 1 && key !== 'contact') mat.setBaseColorFactor([gain, gain, gain, alpha]);
		const primitive = doc
			.createPrimitive()
			.setMaterial(mat)
			.setIndices(stream('SCALAR', g.index.array))
			.setAttribute('POSITION', stream('VEC3', g.attributes.position.array))
			.setAttribute('NORMAL', stream('VEC3', g.attributes.normal.array))
			.setAttribute(
				'COLOR_0',
				stream(
					g.attributes.color.itemSize === 4 ? 'VEC4' : 'VEC3',
					g.attributes.color.array
				).setNormalized(true)
			);
		if (key in paper) {
			const finish = doc
				.createExtension(KHRMaterialsSpecular)
				.createSpecular()
				.setSpecularFactor(paper[key]);
			mat
				.setRoughnessFactor(0.82)
				.setMetallicFactor(0)
				.setExtension('KHR_materials_specular', finish);
		}
		if (textures.has(key)) {
			const { bytes, mime, minFilter } = textures.get(key);
			if (mime === 'image/webp') doc.createExtension(EXTTextureWebP).setRequired(true);
			mat.setBaseColorTexture(doc.createTexture(key).setImage(bytes).setMimeType(mime));
			if (minFilter) mat.getBaseColorTextureInfo().setMinFilter(minFilter);
			if (emissive[key]) {
				mat.setEmissiveTexture(mat.getBaseColorTexture()).setEmissiveFactor(emissive[key]);
			}
			if (mime === 'image/png') mat.setAlphaMode('MASK').setAlphaCutoff(0.45);
			primitive.setAttribute('TEXCOORD_0', stream('VEC2', g.attributes.uv.array));
		}
		// Vertex alpha already contains the optical density of these layers.
		if (unlit.includes(key)) {
			mat.setExtension(
				'KHR_materials_unlit',
				doc.createExtension(KHRMaterialsUnlit).setRequired(true).createUnlit()
			);
			if (key === 'pool') mat.setAlphaMode('BLEND').setBaseColorFactor([1, 1, 1, 1]);
			if (key === 'haze') {
				const colors = g.attributes.color;
				for (let i = 0; i < colors.count; i++) colors.setXYZ(i, 1, 0.66, 0.28);
				mat.setBaseColorFactor([1, 1, 1, alpha]).setEmissiveFactor([0, 0, 0]);
			}
		}
		mesh.addPrimitive(primitive);
		tris += g.index.count / 3;
	}
	groups.clear();
	textures.clear();
	return { doc, tris };
}

export async function save(name, directory = out, options) {
	mkdirSync(directory, { recursive: true });
	const { doc } = assemble(name, options);
	await options?.bake?.(doc);
	const tris = doc
		.getRoot()
		.listMeshes()
		.flatMap((mesh) => mesh.listPrimitives())
		.reduce((sum, p) => sum + p.getIndices().getCount() / 3, 0);
	await doc.transform(draco({ quantizePosition: 15, quantizeNormal: 10 }));
	const glb = await io.writeBinary(doc);
	writeFileSync(new URL(name + '.glb', directory), glb);
	console.log(name, tris, 'triangles', glb.length, 'bytes');
}
