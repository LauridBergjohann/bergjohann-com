import { createRequire } from 'node:module';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { mkdirSync } from 'node:fs';

export const tools = createRequire(resolve('package.json')),
	sharp = tools('sharp');
export const { NodeIO } = tools('@gltf-transform/core'),
	{ ALL_EXTENSIONS } = tools('@gltf-transform/extensions'),
	{ draco, mergeDocuments, prune, unpartition, simplifyPrimitive, weldPrimitive } = tools(
		'@gltf-transform/functions'
	);
export const io = new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({
	'draco3d.decoder': await tools('draco3dgltf').createDecoderModule(),
	'draco3d.encoder': await tools('draco3dgltf').createEncoderModule()
});
export const out = fileURLToPath(new URL('../../static/assets/home/', import.meta.url)),
	site = fileURLToPath(new URL('../../static/', import.meta.url)),
	showcase = resolve('apps/website/static/assets/showcase') + '/';
mkdirSync(out, { recursive: true });
