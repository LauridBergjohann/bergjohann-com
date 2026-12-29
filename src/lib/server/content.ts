import { modelGrid } from './data/models.js';
import type { ContentPage } from '#lib/api/content.js';
import type { PageDocument } from './content-model';
import { pageDocuments as sources } from './page-store';
import { indexPublicationPreviews } from './publication-previews';
import { pathFor, type Locale } from '#lib/i18n/locale.js';

export function localized(value: unknown, locale: Locale, key?: string): unknown {
	if (Array.isArray(value)) return value.map((item) => localized(item, locale));
	if (value && typeof value === 'object') {
		const record = value as Record<string, unknown>;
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

const publications = sources.find((page) => page.id === 'publications');
if (!publications) throw new Error('Missing publications page');
const previews = {
	de: indexPublicationPreviews(localizeDocument(publications, 'de')),
	en: indexPublicationPreviews(localizeDocument(publications, 'en'))
};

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
				const preview = previews[locale].get(event.action.href);
				if (preview) event.media = structuredClone(preview);
			}
		}
	}
	return page;
}

export function getPages(locale: Locale): ContentPage[] {
	return sources.map((source) => localizePage(source, locale));
}

export function getPage(locale: Locale, slug: string): ContentPage | undefined {
	const source = sources.find((page) => page.slugs[locale] === slug);
	return source ? localizePage(source, locale) : undefined;
}

export function findPageBySlug(slug: string): ContentPage | undefined {
	const source = sources.find((page) => page.slugs.en === slug || page.slugs.de === slug);
	return source ? localizePage(source, 'en') : undefined;
}
