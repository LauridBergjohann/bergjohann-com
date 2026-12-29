import { modelSummaries } from './data/models.js';
import { existsSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import type { SectionData } from '@page-sections/core';
import type { ContentPage } from '#lib/api/content.js';
import { locales, pathFor } from '#lib/i18n/locale.js';
import { findPageBySlug, getPage, getPages, localized } from './content';

function visit(
	value: unknown,
	check: (value: unknown, path: string[]) => void,
	path: string[] = []
) {
	check(value, path);
	if (value && typeof value === 'object') {
		for (const [key, child] of Object.entries(value)) visit(child, check, [...path, key]);
	}
}

function structure(value: unknown): unknown {
	if (Array.isArray(value)) return value.map(structure);
	if (value && typeof value === 'object') {
		return Object.fromEntries(Object.entries(value).map(([key, child]) => [key, structure(child)]));
	}
	return typeof value;
}

function media(page: ContentPage): string[] {
	const paths: string[] = [];
	visit(page, (value) => {
		if (typeof value === 'string' && value.startsWith('/images/')) paths.push(value);
	});
	return paths;
}

describe('localized page content', () => {
	it('translates page paths while preserving repeated filters and fragments', () => {
		const suffix = '?tag=ux&tag=ui#blog-filters';
		for (const locale of locales) {
			expect(localized({ href: '/blog' + suffix }, locale)).toEqual({
				href: '/' + locale + '/blog' + suffix
			});
			for (const href of ['//example.com/blog', '/assets/foo.webp', '/de/blog']) {
				expect(localized({ href: href + suffix }, locale)).toEqual({ href: href + suffix });
			}
		}
		expect(localized({ href: '/workshop#tools' }, 'de')).toEqual({ href: '/de/werkstatt#tools' });
	});

	it('links timeline documents to the matching localized publication and shares only its pages', () => {
		for (const locale of locales) {
			const pages = getPages(locale);
			const publications = pages.find((page) => page.id === 'publications')!;
			const prefix = pathFor(locale, publications.slug) + '/#';
			const timeline = pages
				.find((page) => page.id === 'career')!
				.sections.find((section) => section.type === 'timeline')!;
			const events = timeline.categories.flatMap((category) => category.events);
			const linked = events.filter((event) => event.action?.href.startsWith(prefix));
			expect(linked).toHaveLength(15);
			expect(events.filter((event) => event.media?.kind === 'document')).toEqual(linked);
			for (const event of linked) {
				const href = event.action!.href;
				const targets = publications.sections.filter((section) => prefix + section.id === href);
				expect(targets, event.id).toHaveLength(1);
				const [target] = targets;
				if (target.type !== 'mediaText' || target.media.kind !== 'document')
					throw new Error(`Missing publication document for ${event.id}`);
				const original = target.media.document;
				expect(original).toMatchObject({ variant: 'auto', mode: 'scroll' });
				expect(event.image).toBeUndefined();
				expect(event.media, event.id).toEqual({
					kind: 'document',
					document: {
						pages: original.pages,
						label:
							locale === 'de'
								? `Zur Veröffentlichung „${target.title}“`
								: `View publication “${target.title}”`,
						href,
						variant: 'compact',
						mode: 'enter'
					}
				});
			}
		}
	});

	it('does not expose mutable cached JSON documents through its responses', () => {
		const original = getPage('en', '')!;
		const response = getPage('en', '')!;
		const projects = response.sections.find((section) => section.type === 'cardGrid');
		if (!projects) throw new Error('Missing home projects');
		projects.headline = 'Changed by a consumer';
		projects.list[0].href = '/changed';
		response.slugs.de = 'changed';
		response.sections.length = 0;
		expect(getPage('en', '')).toEqual(original);
		expect(getPage('de', '')?.sections.find((section) => section.id === 'welcome')?.headline).toBe(
			'Hallo, ich bin Laurid.'
		);
	});
	it('resolves each translated slug to the same page identity', () => {
		const expectedIds = [
			'home',
			'blog',
			'projects',
			'page-sections',
			'spatial-elements',
			'b-different-games',
			'model-making',
			'brick-design',
			'vehicles',
			'ships',
			'model-world',
			'workbench',
			'vw-t3-california',
			'about',
			'career',
			'publications',
			'hobbies',
			'privacy',
			'imprint',
			'sections'
		];
		for (const locale of locales) {
			const pages = getPages(locale);
			expect(pages.map((page) => page.id)).toEqual(expectedIds);
			expect(new Set(pages.map((page) => page.slug)).size).toBe(pages.length);
			for (const page of pages) {
				expect(getPage(locale, page.slug)?.id).toBe(page.id);
				expect(findPageBySlug(page.slug)?.id).toBe(page.id);
				expect(page.locale).toBe(locale);
				expect(page.slugs[locale]).toBe(page.slug);
			}
		}
		expect(getPage('de', 'privacy')).toBeUndefined();
		expect(getPage('en', 'datenschutz')).toBeUndefined();
		expect(findPageBySlug('missing-page')).toBeUndefined();
	});

	it('returns translated text while exposing only slugs for the other language', () => {
		expect(getPage('de', 'datenschutz')?.sections[0].headline).toBe('Datenschutzerklärung');
		expect(getPage('en', 'privacy')?.sections[0].headline).toBe('Privacy Policy');
		for (const locale of locales) {
			for (const page of getPages(locale)) {
				visit(page, (value, path) => {
					if (value && typeof value === 'object' && 'en' in value && 'de' in value) {
						expect(path).toEqual(['slugs']);
					}
					if (typeof value === 'string') expect(value).not.toContain('\uFFFD');
				});
			}
		}
	});

	it('keeps page structures and all light/dark media identical between languages', () => {
		for (const english of getPages('en')) {
			const german = getPage('de', english.slugs.de)!;
			expect(structure(english)).toEqual(structure(german));
			expect(english.sections.map(({ id, type }) => ({ id, type }))).toEqual(
				german.sections.map(({ id, type }) => ({ id, type }))
			);
			expect(media(english)).toEqual(media(german));
			for (const path of media(english)) {
				expect(existsSync(resolve('static', path.slice(1))), path).toBe(true);
			}
		}
	});

	it('links only to existing pages in the active language or valid external destinations', () => {
		for (const locale of locales) {
			const pages = getPages(locale);
			const models = new Set(modelSummaries(locale).map((m) => m.href));
			const targets = new Map(pages.map((page) => [pathFor(locale, page.slug), page]));
			function anchors(page: ContentPage) {
				const sectionIds = new Set<string>();
				function collectSections(sections: SectionData[]) {
					for (const section of sections) {
						sectionIds.add(section.id);
						if (section.type === 'grid')
							for (const block of section.blocks) collectSections(block.sections);
					}
				}
				collectSections(page.sections);
				return sectionIds;
			}
			for (const page of pages) {
				visit(page, (value, path) => {
					if (path.at(-1) !== 'href' || typeof value !== 'string') return;
					if (value.startsWith('#') || value.startsWith('/')) {
						const url = new URL(value, `https://bergjohann.com${pathFor(locale, page.slug)}`);
						if (!url.hash && models.has(url.pathname)) return;
						const target = targets.get(url.pathname.replace(/\/+$/, ''));
						expect(target, value).toBeDefined();
						if (target && url.hash)
							expect(anchors(target).has(decodeURIComponent(url.hash.slice(1))), value).toBe(true);
					} else expect(new URL(value).protocol).toMatch(/^(https:|mailto:)$/);
				});
			}
		}
		for (const locale of locales) {
			const cards = getPage(locale, '')?.sections.find((section) => section.type === 'cardGrid');
			expect(cards?.list.map((card) => card.href)).toEqual(
				['page-sections', 'spatial-elements', 'b-different-games'].map(
					(id) => '/' + locale + '/software/' + id
				)
			);
		}
	});
});
