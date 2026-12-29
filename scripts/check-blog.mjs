import { readFileSync } from 'node:fs';
import { join } from 'node:path';

/** @param {unknown} value @param {string} message */
function check(value, message) {
	if (!value) throw new Error(message);
}
const slug = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
/** @param {string} value */
function timestamp(value) {
	const iso = /^\d{4}-\d{2}-\d{2}T(?:[01]\d|2[0-3]):[0-5]\d:[0-5]\d(?:Z|[+-]\d{2}:\d{2})$/;
	return (
		iso.test(value) &&
		Number.isFinite(Date.parse(value)) &&
		new Date(value.slice(0, 10)).toISOString().slice(0, 10) === value.slice(0, 10)
	);
}
/** @param {Record<string,unknown>} value */
const translated = (value) =>
	['de', 'en'].every((key) => typeof value?.[key] === 'string' && String(value[key]).trim());
/** @param {unknown} item @param {string} root @param {string} name */
function inspect(item, root, name) {
	if (!item || typeof item !== 'object') return;
	if ('en' in item || 'de' in item)
		check(translated(/** @type {Record<string, unknown>} */ (item)), name + ' missing translation');
	for (const [key, value] of Object.entries(item)) {
		if (['src', 'srcDark', 'poster'].includes(key) && typeof value === 'string') {
			check(value.startsWith('/') && !value.includes('..'), name + ' invalid media ' + value);
			const data = readFileSync(join(root, 'static', value));
			if (value.endsWith('.webp')) {
				const kind = data.toString('ascii', 12, 16);
				const [w, h] =
					kind === 'VP8X'
						? [data.readUIntLE(24, 3) + 1, data.readUIntLE(27, 3) + 1]
						: kind === 'VP8L'
							? [1 + (data.readUInt32LE(21) & 16383), 1 + ((data.readUInt32LE(21) >> 14) & 16383)]
							: [data.readUInt16LE(26) & 16383, data.readUInt16LE(28) & 16383];
				const { width, height } = /** @type {{width?:number,height?:number}} */ (item);
				check(
					(!width || w === width) && (!height || h === height),
					name + ' media dimensions ' + value
				);
			}
		}
		inspect(value, root, name);
	}
}

/**
 * @param {import('../src/lib/server/content-model').Post[]} posts
 * @param {Record<string,Record<string,string>>} tags
 * @param {readonly import('../src/lib/server/content-model').PageDocument[]} pages
 * @param {string} root
 */
export function validateBlog(posts, tags, pages, root) {
	const ids = new Set(pages.map((page) => page.id));
	const routes = new Set([
		'blog/feed.xml',
		'blog/feed',
		...pages.flatMap((page) => Object.values(page.slugs))
	]);
	const projects = new Set(
		pages.filter((p) => p.slugs.en.startsWith('software/')).map((p) => p.id)
	);
	for (const [id, names] of Object.entries(tags))
		check(slug.test(id) && translated(names), 'Invalid tag ' + id);
	for (const p of posts) {
		const name = p.id;
		check(
			slug.test(name) && name.startsWith('blog-') && !ids.has(name),
			'Invalid or duplicate post ' + name
		);
		ids.add(name);
		check(
			['published', 'draft'].includes(p.status) &&
				timestamp(p.publishedAt) &&
				(p.updatedAt === undefined ||
					(timestamp(p.updatedAt) && Date.parse(p.updatedAt) > Date.parse(p.publishedAt))),
			name + ' invalid date or status'
		);
		check(
			[p.title, p.description, p.slugs, p.image?.alt].every(translated),
			name + ' missing translation'
		);
		if (p.teaserFrom) {
			const project = pages.find((page) => page.id === p.teaserFrom);
			check(
				project?.sections.some((s) => s.type === 'hero' && s.video?.src),
				name + ' missing project teaser'
			);
		}
		if (typeof p.image.src !== 'string') {
			check(translated(p.image.src), name + ' missing preview translation');
			for (const src of Object.values(p.image.src)) inspect({ ...p.image, src }, root, name);
		}
		check(p.image.src && p.image.width > 0 && p.image.height > 0, name + ' invalid preview');
		for (const path of new Set(Object.values(p.slugs))) {
			check(
				path.startsWith('blog/') && slug.test(path.slice(5)) && !routes.has(path),
				name + ' invalid or conflicting slug ' + path
			);
			routes.add(path);
		}
		/** @param {string[]} list @param {(value:string)=>boolean} valid */
		const unique = (list, valid) => new Set(list).size === list.length && list.every(valid);
		check(
			unique(p.tags, (t) => Object.hasOwn(tags, t)),
			name + ' unknown or duplicate tag'
		);
		check(
			unique(p.projectIds ?? [], (id) => projects.has(id)),
			name + ' unknown or duplicate project'
		);
		const used = new Set(['blog-heading', 'blog-links', 'blog-cards', name]);
		for (const section of p.sections) {
			if (typeof section.id !== 'string') throw new Error(name + ' requires stable section IDs');
			check(
				slug.test(section.id) && !used.has(section.id),
				name + ' invalid or duplicate section ' + section.id
			);
			used.add(section.id);
			check(!('headingLevel' in section) || section.headingLevel !== 1, name + ' multiple H1s');
		}
		inspect(p, root, name);
	}
}
