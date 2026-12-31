import { describe, it, expect } from 'vitest';
import { validatePage } from '@page-sections/core/validation';
import {
	validateSpatialScene,
	validateSpatialResource
} from '@spatial-elements/core/spatial-element/validation';
import { locales, pathFor } from '#lib/i18n/locale.js';
import { deskScene, withDeskBricks } from '#lib/home.js';
import { careerScene } from '#lib/career.js';
import { workbenchScene } from '#lib/workbench.js';
import { workshop } from '#lib/workshop.js';
import { deskPrints } from '#lib/deskPrints.js';
import assets from '#lib/spatial-assets.json';
import { localContent } from './page-store.js';
import { createContent, resolvePage, getPages, localized } from './content.js';
import { modelCollection } from './data/models.js';

describe('Publishing contracts', () => {
	for (const locale of locales) {
		it('validates localized pages and articles including drafts in ' + locale, () => {
			for (const { id, slugs } of [...localContent.pages, ...localContent.posts]) {
				const doc = resolvePage(locale, slugs[locale], true);
				expect(doc?.id).toBe(id);
				expect.soft(validatePage(doc), id).toEqual([]);
			}
		});
		it('validates the linked scenes and the wall print destinations in ' + locale, () => {
			const pages = getPages(locale);
			const page = (id: string) => pages.find((p) => p.id === id)!;
			const bench = page('model-making');
			const topics = bench.sections.find((s) => s.type === 'cardGrid')!;
			const bricks = modelCollection(locale).scene;
			const desk = deskScene(locale, page('home').title);
			const scenes = [
				desk,
				withDeskBricks(bricks),
				careerScene(page('career')),
				bricks,
				workbenchScene(bench.title, pathFor(locale, bench.slug), topics.list, bricks),
				workshop(locale, page('workbench'), page('vw-t3-california')).scene
			];
			for (const scene of scenes) expect.soft(validateSpatialScene(scene), scene.id).toEqual([]);
			const hobby = page('hobbies');
			const media = new Set<string>();
			for (const [id, ref] of Object.entries(deskPrints)) {
				expect(media.has(ref.mediaId)).toBe(false);
				media.add(ref.mediaId);
				const placement = desk.placements.find((p) => p.id === id);
				expect(placement?.transition).toEqual({ type: 'shared-image', ...ref });
				expect(placement?.href).toBe(pathFor(locale, hobby.slug) + '#' + ref.target);
				const target = hobby.sections.find((s) => s.id === ref.target);
				expect(
					target?.type === 'mediaText' && target.media.kind === 'image' && target.media.image.src
				).toBeTruthy();
			}
		});
	}
	it('checks every asset, including shared geometry outside the initial camera', () => {
		for (const entries of Object.values(assets))
			for (const resource of Object.values(entries)) {
				expect(validateSpatialResource(resource), resource.url).toEqual([]);
			}
	});
	it('rejects broken editorial references before passing values to the renderer', () => {
		for (const href of [
			{ pageId: 'missing' },
			{ pageId: 'home', sectionId: 'missing' },
			{ pageId: 'home', query: '#broken' }
		])
			expect(() => localized({ href }, 'en')).toThrow();
	});
	it('uses the same renderer input for a draft and a publication without leaking it to other requests', () => {
		const post = localContent.posts[0];
		const draft = {
			...post,
			publishedAt: '2020-01-01T10:00:00Z',
			status: 'draft' as const,
			title: { en: 'Draft', de: 'Entwurf' }
		};
		const source = {
			...localContent,
			posts: [draft],
			pages: localContent.pages.map((page) =>
				page.id === 'projects' ? { ...page, slugs: { de: 'entwicklung', en: 'development' } } : page
			)
		};
		const preview = createContent(source);
		const published = createContent({ ...source, posts: [{ ...draft, status: 'published' }] });
		for (const locale of locales) {
			const slug = draft.slugs[locale];
			expect(preview.resolvePage(locale, slug)).toBeUndefined();
			expect(preview.blogSearch(locale)).toEqual([]);
			expect(preview.resolvePage(locale, '')?.latestPosts).toEqual([]);
			const candidate = preview.resolvePage(locale, slug, true)!;
			expect(candidate.article?.preview).toBe(true);
			expect(candidate.title).toBe(draft.title[locale]);
			expect(candidate.sections).toEqual(published.resolvePage(locale, slug)?.sections);
			expect(resolvePage(locale, slug)?.title).toBe(post.title[locale]);
			const link = { href: { pageId: 'projects' } };
			expect(preview.localized(link, locale)).toEqual({
				href: locale === 'de' ? '/de/entwicklung' : '/en/development'
			});
			expect(localized(link, locale)).toEqual({ href: '/' + locale + '/software' });
		}
	});
});
