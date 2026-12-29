import { writeFile } from 'node:fs/promises';
import { format, resolveConfig } from 'prettier';

/** Keep regenerated asset manifests in the same format as hand-authored JSON. */
export async function writeSpatialData(target, value) {
	const text = await format(JSON.stringify(value), {
		...(await resolveConfig(target)),
		parser: 'json'
	});
	await writeFile(target, text);
}
