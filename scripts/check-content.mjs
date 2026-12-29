import { validateBlog } from './check-blog.mjs';
import { readFileSync, readdirSync } from 'node:fs';
import { dirname, resolve, relative } from 'node:path';
import { fileURLToPath } from 'node:url';
import ts from 'typescript';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const directory = resolve(root, 'src/lib/server/data/pages');
const read = (name) => JSON.parse(readFileSync(resolve(directory, name), 'utf8'));
const order = read('index.json');
if (
	!Array.isArray(order) ||
	order.some((id) => typeof id !== 'string' || !/^[a-z0-9-]+$/.test(id))
) {
	throw new Error(
		'pages/index.json must contain page IDs (lowercase letters, numbers and hyphens).'
	);
}
if (new Set(order).size !== order.length)
	throw new Error('Duplicate page IDs in pages/index.json.');
const filenames = readdirSync(directory).filter((name) => name.endsWith('.page.json'));
if (
	filenames.length !== order.length ||
	order.some((id) => !filenames.includes(`${id}.page.json`))
) {
	throw new Error('pages/index.json must list every .page.json file exactly once.');
}

// Check JSON literals against the actual package types, without duplicating their
// schema or widening discriminator strings as TypeScript JSON imports would do.
// Virtual source files are used only by the compiler; no generated files are written.
const configPath = resolve(root, 'tsconfig.json');
const config = ts.readConfigFile(configPath, ts.sys.readFile);
if (config.error) throw new Error(ts.flattenDiagnosticMessageText(config.error.messageText, '\n'));
const parsed = ts.parseJsonConfigFileContent(config.config, ts.sys, root);
const virtual = new Map();
const slugs = { en: new Set(), de: new Set() };
for (const id of order) {
	const name = `${id}.page.json`;
	const document = read(name);
	if (document.id !== id) throw new Error(`${name}: id must match the filename.`);
	for (const locale of ['en', 'de']) {
		const slug = document.slugs?.[locale];
		if (typeof slug !== 'string' || (slug !== '' && !/^[a-z0-9-]+(?:\/[a-z0-9-]+)*$/.test(slug))) {
			throw new Error(`${name}: invalid ${locale} slug.`);
		}
		if (slugs[locale].has(slug)) throw new Error(`${name}: duplicate ${locale} slug "${slug}".`);
		slugs[locale].add(slug);
	}
	const path = resolve(directory, `${name}.ts`);
	virtual.set(
		path,
		`import type { PageDocument } from '../../content-model';\nconst document: PageDocument = ${JSON.stringify(document, null, '\t')};\nexport default document;\n`
	);
}
const blog = resolve(directory, '../blog');
const posts = readdirSync(blog)
	.filter((name) => name.endsWith('.json') && name !== 'tags.json')
	.map((name) => {
		const doc = JSON.parse(readFileSync(resolve(blog, name), 'utf8'));
		if (name !== doc.id + '.json') throw new Error(name + ' must match the blog ID');
		virtual.set(
			resolve(blog, name + '.ts'),
			"import type {Post} from '../../content-model';\nconst post:Post=" +
				JSON.stringify(doc, null, '\t') +
				';\nexport default post;\n'
		);
		return doc;
	});
validateBlog(
	posts,
	JSON.parse(readFileSync(resolve(blog, 'tags.json'), 'utf8')),
	order.map((id) => read(id + '.page.json')),
	root
);
console.log('Validated ' + posts.length + ' bilingual blog posts.');
// JSON import inference widens tuple and enum literals. Type-check the actual
// authored values against the renderer before accepting the adapter's narrowing.
const brickDir = resolve(directory, '../bricks');
for (const [name, type] of [
	['environment', "SpatialScene['environment']"],
	[
		'models',
		"Array<{base:Pick<SpatialElementData,'id'|'geometry'|'modelSequence'|'hdr'|'camera'|'carouselView'|'environmentOptions'|'fallbackImage'|'fallbackImageSize'>}>"
	]
]) {
	const raw = JSON.parse(readFileSync(resolve(brickDir, name + '.json'), 'utf8'));
	const value = name === 'models' ? raw.map(({ base }) => ({ base })) : raw;
	virtual.set(
		resolve(brickDir, name + '.json.ts'),
		"import type {SpatialScene,SpatialElementData} from '@spatial-elements/sveltekit';\nfunction check<T extends " +
			type +
			'>(input:T) {return input;}\nexport const data = check(' +
			JSON.stringify(value, null, '\t') +
			');\n'
	);
}

const options = { ...parsed.options, noEmit: true, incremental: false };
const host = ts.createCompilerHost(options);
const originalGetSourceFile = host.getSourceFile.bind(host);
host.getSourceFile = (file, languageVersion, onError, shouldCreateNewSourceFile) => {
	const source = virtual.get(resolve(file));
	return source === undefined
		? originalGetSourceFile(file, languageVersion, onError, shouldCreateNewSourceFile)
		: ts.createSourceFile(file, source, languageVersion, true);
};
const program = ts.createProgram([...virtual.keys()], options, host);
const diagnostics = [...parsed.errors, ...ts.getPreEmitDiagnostics(program)];
if (diagnostics.length) {
	console.error(
		ts.formatDiagnosticsWithColorAndContext(diagnostics, {
			getCurrentDirectory: () => root,
			getCanonicalFileName: (file) => relative(root, file),
			getNewLine: () => '\n'
		})
	);
	process.exitCode = 1;
} else {
	console.log(`Validated ${order.length} JSON page documents against Page Sections types.`);
}
