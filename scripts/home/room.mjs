// node ../bergjohann-com/scripts/home/room.mjs <path to blender> [size] [samples]
import { execFileSync } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { io, tools, draco, out } from './assets.mjs';
const { Document } = tools('@gltf-transform/core');
const { KHRMaterialsUnlit } = tools('@gltf-transform/extensions');
const tmp = mkdtempSync(join(tmpdir(), 'office-'));
try {
	execFileSync(
		process.argv[2],
		[
			'-b',
			'--factory-startup',
			'--python-exit-code',
			'1',
			'-P',
			fileURLToPath(new URL('./room.py', import.meta.url)),
			'--',
			tmp,
			process.argv[3] ?? '4096',
			process.argv[4] ?? '112'
		],
		{ stdio: 'inherit' }
	);
	const { vertices, uvs, faces } = JSON.parse(readFileSync(join(tmp, 'room.json'), 'utf8'));
	const doc = new Document(),
		buffer = doc.createBuffer();
	const attr = (type, data) => doc.createAccessor().setType(type).setBuffer(buffer).setArray(data);
	const map = doc
		.createTexture()
		.setImage(readFileSync(join(tmp, 'room.jpg')))
		.setMimeType('image/jpeg');
	const mat = doc
		.createMaterial('interior')
		.setDoubleSided(true)
		.setBaseColorTexture(map)
		.setExtension('KHR_materials_unlit', doc.createExtension(KHRMaterialsUnlit).createUnlit());
	const mesh = doc.createMesh().addPrimitive(
		doc
			.createPrimitive()
			.setMaterial(mat)
			.setAttribute('POSITION', attr('VEC3', new Float32Array(vertices.flat())))
			.setAttribute('TEXCOORD_0', attr('VEC2', new Float32Array(uvs.flat())))
			.setIndices(
				attr('SCALAR', new Uint32Array(faces.flatMap(([a, b, c, d]) => [a, b, c, a, c, d])))
			)
	);
	doc.createScene().addChild(doc.createNode().setMesh(mesh));
	await doc.transform(draco({ quantizePosition: 15, quantizeTexcoord: 15 }));
	await io.write(out + 'interior.glb', doc);
} finally {
	rmSync(tmp, { recursive: true, force: true });
}
