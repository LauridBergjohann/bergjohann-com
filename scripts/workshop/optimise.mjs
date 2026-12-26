// Run offline, in metres. Keep UV seams, borders, sharp edges and glass intact.
// Restrict collapses to sub-millimetre deviations and penalise normal changes
// so even the small highlights on the wheel rims and the roof stay in place.
import { createRequire } from 'node:module';
import { resolve } from 'node:path';

const tool = createRequire(resolve('package.json'));
const { MeshoptSimplifier } = tool('meshoptimizer');
const { compactPrimitive } = tool('@gltf-transform/functions');

export async function optimiseSolids(doc, room = false) {
	await MeshoptSimplifier.ready;
	for (const mesh of doc.getRoot().listMeshes())
		for (const prim of mesh.listPrimitives()) {
			const name = prim.getMaterial().getName();
			if (
				prim.getAttribute('TEXCOORD_0') ||
				['clear', 'smoked', 'gelcoat', 'pool', 'contact', 'haze'].includes(name)
			)
				continue;
			const indices = prim.getIndices(),
				position = prim.getAttribute('POSITION');
			const normals = prim.getAttribute('NORMAL'),
				colors = prim.getAttribute('COLOR_0');
			const attributes = new Float32Array(position.getCount() * 6);
			for (let i = 0; i < position.getCount(); i++) {
				attributes.set(normals.getElement(i, []), 6 * i);
				attributes.set(colors.getElement(i, []), 6 * i + 3);
			}
			const [reduced] = MeshoptSimplifier.simplifyWithAttributes(
				new Uint32Array(indices.getArray()),
				position.getArray(),
				3,
				attributes,
				6,
				[0.006, 0.006, 0.006, 0.1, 0.1, 0.1],
				null,
				0,
				room ? 0.0018 : name === 'rubber' ? 0.00085 : 0.0005,
				['ErrorAbsolute', 'LockBorder', 'PreserveFolds']
			);
			indices.setArray(reduced);
			compactPrimitive(prim);
		}
}
