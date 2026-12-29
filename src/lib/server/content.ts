import { modelGrid } from './data/models.js';
import type { ContentPage } from '#lib/api/content.js';
import type { PageDocument, ContentSource } from './content-model';
import { localContent } from './page-store';
import { createBlog } from './blog.js';
import { indexPublicationPreviews } from './publication-previews';
import { pathFor, type Locale } from '#lib/i18n/locale.js';

function hasSection(sections: PageDocument['sections'], id: string): boolean {
	return sections.some(
		(section) =>
			section.id === id ||
			(section.type === 'grid' && section.blocks.some((block) => hasSection(block.sections, id)))
	);
}

/** Scope all lookups to one snapshot. A preview never changes the public resolver. */
export function createContent(sourceData: ContentSource) {
	const sources = sourceData.pages;
	const byId = new Map(sources.map((page) => [page.id, page]));
	if (byId.size !== sources.length) throw new Error('Duplicate page ID');
	function localized(value: unknown, locale: Locale, key?: string): unknown {
		if (Array.isArray(value)) return value.map((item) => localized(item, locale));
		if (value && typeof value === 'object') {
			const record = value as Record<string, unknown>;
			if (key === 'href' && 'pageId' in record) {
				const { pageId, sectionId, query } = record;
				const target = typeof pageId === 'string' && byId.get(pageId);
				if (!target) throw new Error('Unresolved page ' + pageId);
				if (
					sectionId !== undefined &&
					(typeof sectionId !== 'string' || !hasSection(target.sections, sectionId))
				)
					throw new Error('Unresolved section ' + pageId + '#' + sectionId);
				if (query !== undefined && (typeof query !== 'string' || /[?#]/.test(query)))
					throw new Error('Invalid query for ' + pageId);
				return (
					pathFor(locale, target.slugs[locale]) +
					(sectionId ? '/' : '') +
					(query ? '?' + query : '') +
					(sectionId ? '#' + sectionId : '')
				);
			}
			if (typeof record.en === 'string' && typeof record.de === 'string') return record[locale];
			return Object.fromEntries(
				Object.entries(record).map(([name, item]) => [name, localized(item, locale, name)])
			);
		}
		if (
			key === 'href' &&
			typeof value === 'string' &&
			value.startsWith('/') &&
			!value.startsWith('//')
		) {
			// Localize the page only. Keep repeated filter keys, escaping and fragments intact.
			const [path] = value.split(/[?#]/, 1);
			const target = sources.find((source) => `/${source.slugs.en}` === path);
			if (target) return pathFor(locale, target.slugs[locale]) + value.slice(path.length);
		}
		return value;
	}

	function localizeDocument(source: PageDocument, locale: Locale): ContentPage {
		const { slugs, ...content } = source;
		return {
			...(localized(content, locale) as Omit<ContentPage, 'locale' | 'slug' | 'slugs'>),
			locale,
			slug: slugs[locale],
			slugs: { ...slugs }
		};
	}

	const publications = byId.get('publications');
	const previews = publications
		? {
				de: indexPublicationPreviews(localizeDocument(publications, 'de')),
				en: indexPublicationPreviews(localizeDocument(publications, 'en'))
			}
		: undefined;

	function localizePage(source: PageDocument, locale: Locale): ContentPage {
		const page = localizeDocument(source, locale);
		if (page.id === 'brick-design') {
			page.sections.unshift(
				{
					id: 'page-heading',
					type: 'heading',
					title: page.title,
					headline: page.title,
					introduction: page.description,
					headingLevel: 1
				},
				modelGrid(locale)
			);
		}
		for (const section of page.sections) {
			if (section.type !== 'timeline') continue;
			for (const category of section.categories) {
				for (const event of category.events) {
					if (event.image || event.media || !event.action?.href) continue;
					const preview = previews?.[locale].get(event.action.href);
					if (preview) event.media = structuredClone(preview);
				}
			}
		}
		return page;
	}

	function getPages(locale: Locale): ContentPage[] {
		return sources.map((source) => localizePage(source, locale));
	}

	function getPage(locale: Locale, slug: string): ContentPage | undefined {
		const source = sources.find((page) => page.slugs[locale] === slug);
		return source ? localizePage(source, locale) : undefined;
	}

	function findPageBySlug(slug: string): ContentPage | undefined {
		const source = sources.find((page) => page.slugs.en === slug || page.slugs.de === slug);
		return source ? localizePage(source, 'en') : undefined;
	}

	const blog = createBlog(sourceData, localized);
	function resolvePage(locale: Locale, slug: string, preview = false) {
		return blog.blogPage(locale, slug, getPage(locale, slug), sourceData.posts, preview);
	}
	return { localized, getPage, getPages, findPageBySlug, resolvePage, ...blog };
}

export const {
	localized,
	getPage,
	getPages,
	findPageBySlug,
	resolvePage,
	blogPreview,
	publishedPosts,
	blogSearch,
	blogPage
} = createContent(localContent);
