// Refresh after exporting scene GLBs. Never read or hash model files in a browser request.
import { validateSpatialResource } from '@spatial-elements/core/spatial-element/validation';
import { defineSpatialAsset } from '@spatial-elements/core/assets';
import { readFile, readdir, writeFile } from 'node:fs/promises';
import { format, resolveConfig } from 'prettier';

const root = new URL('../', import.meta.url);
const file = (path) => new URL(path, root);
const check = process.argv.includes('--check');
async function resource(path) {
	const { url, revision, requirements, metadata } = await defineSpatialAsset(
		file('static/assets/' + path),
		'/assets/' + path
	);
	const resource = { url, format: 'glb', revision, requirements };
	const problems = validateSpatialResource(resource);
	if (problems.length) throw new Error(path + ' ' + JSON.stringify(problems));
	// The detail stage needs the contact plane when its environment first attaches.
	if (path === 'workshop/california.glb') {
		if (!metadata.bounds) throw new Error('Missing model bounds for ' + path);
		return { ...resource, bounds: metadata.bounds };
	}
	return resource;
}
async function generate(path, object) {
	const target = file(path);
	const text = await format(JSON.stringify(object), {
		...(await resolveConfig(target)),
		parser: 'json'
	});
	if (!check) return writeFile(target, text);
	if (JSON.stringify(JSON.parse(await readFile(target, 'utf8'))) !== JSON.stringify(object))
		throw new Error(path + ' is stale. Run npm run generate:spatial.');
}

const scenes = {};
for (const folder of ['home', 'workshop', 'model-making']) {
	const files = (await readdir(file('static/assets/' + folder)))
		.filter((name) => name.endsWith('.glb') && name !== 'helicopter.glb')
		.sort();
	const entries = {};
	for (const name of files) entries[name.slice(0, -4)] = await resource(folder + '/' + name);
	scenes[folder] = entries;
}
await generate('src/lib/spatial-assets.json', scenes);

const bricks = 'src/lib/server/data/bricks/';
const previews = {};
for (const { id } of JSON.parse(await readFile(file(bricks + 'models.json'), 'utf8'))) {
	previews[id] = await resource('playground/' + id + '-scene.glb');
}
await generate(bricks + 'preview.json', previews);
const room = JSON.parse(await readFile(file(bricks + 'environment.json'), 'utf8'));
for (const object of room.objects)
	object.resource = await resource(object.resource.url.slice('/assets/'.length));
await generate(bricks + 'environment.json', room);
