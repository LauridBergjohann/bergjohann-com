import { describe, it, expect } from 'vitest';
import { posts, publishedPosts, blogPage } from './blog.js';
import { getPage } from './content.js';
import { searchPages } from './search.js';
import { rss, sitemap } from './discovery.js';
import { filteredPosts, blogDate } from '../blog.js';
import { validateBlog } from '../../../scripts/check-blog.mjs';
import labels from './data/blog/tags.json';
import { pageDocuments } from './page-store.js';

describe('Blog', () => {
	const live = publishedPosts(posts, Date.parse('2026-12-28'));
	const [spatial, birka, relaunch] = live;
	it('orders by release and ID, hides drafts and future entries even by direct route', () => {
		const draft = { ...spatial, status: 'draft' as const };
		const future = { ...birka, publishedAt: '9999-12-31T12:00:00Z' };
		const other = { ...relaunch, id: 'blog-a' };
		expect(
			publishedPosts([draft, future, { ...relaunch, updatedAt: spatial.publishedAt }, other]).map(
				(p) => p.id
			)
		).toEqual([other.id, relaunch.id]);
		for (const p of [draft, future]) {
			expect(blogPage('de', p.slugs.de, undefined, [p])).toBeUndefined();
			expect(blogPage('de', p.slugs.de, undefined, [p], true)?.article?.preview).toBe(true);
		}
		expect(blogDate('2026-10-31T23:00:00Z', 'de')).toBe('1. November 2026');
	});
	it('rejects invalid post data', () => {
		for (const data of [
			{ tags: ['ux', 'ux'] },
			{ slugs: { de: 'blog/feed.xml', en: 'blog/test' } },
			{ publishedAt: '2026-02-31T00:00:00Z' },
			{ projectIds: ['missing'] },
			{ sections: [spatial.sections[0], spatial.sections[0]] }
		]) {
			expect(() =>
				validateBlog([{ ...spatial, ...data }], labels, pageDocuments, process.cwd())
			).toThrow();
		}
	});
	for (const locale of ['de', 'en'] as const) {
		const index = (source = live) =>
			blogPage(locale, 'blog', getPage(locale, 'blog'), source)!.magazine!;
		it('keeps ' + locale + ' previews flat and the monitor limited to three', () => {
			const fourth = { ...spatial, id: 'blog-more', slugs: { de: 'blog/mehr', en: 'blog/more' } };
			for (const sample of [[], [spatial], live, [fourth, ...live]]) {
				const { posts, tags } = index(sample);
				expect(posts).toHaveLength(sample.length);
				expect(tags.length).toBe(new Set(sample.flatMap((p) => p.tags)).size);
				expect(posts.some((p) => 'sections' in p)).toBe(false);
				const monitor = blogPage(locale, '', getPage(locale, ''), sample)?.latestPosts ?? [];
				expect(monitor.map((p) => p.image)).toEqual(posts.slice(0, 3).map((p) => p.image.src));
				expect(monitor.map((p) => p.href)).toEqual(posts.slice(0, 3).map((p) => p.href));
			}
			for (const p of live) {
				const page = blogPage(locale, p.slugs[locale], undefined)!;
				expect(page.title).toBe(p.title[locale]);
				expect(page.relatedPosts?.some((item) => item.id === p.id)).toBe(false);
				for (const link of page.article!.projects) {
					const slug = link.href.slice(4);
					expect(
						blogPage(locale, slug, getPage(locale, slug))?.relatedPosts?.map((r) => r.id)
					).toContain(p.id);
				}
			}
		});
		it('filters ' + locale + ' once in canonical order', () => {
			const { posts, tags } = index();
			const by = (...query: string[]) => filteredPosts(posts, tags, query);
			expect(by('ignored', 'ux', 'ux').active).toEqual(['ux']);
			expect(by('ux').results.map((p) => p.id)).toEqual([spatial.id, relaunch.id]);
			expect(by('3d').results).toHaveLength(1);
			expect(by('games', '3d').results.map((p) => p.id)).toEqual([spatial.id, birka.id]);
			expect(by('games', 'ux').results).toEqual(posts);
		});
		it('indexes ' + locale + ' content once and links published URLs', () => {
			for (const [query, id] of [
				['WebSockets', spatial.id],
				['WebSockets', relaunch.id],
				['WebGPU', spatial.id],
				['Birka', birka.id]
			]) {
				expect(searchPages(locale, query).pages.map((p) => p.id)).toContain(id);
			}
			for (const p of index().posts) {
				expect(rss(locale)).toContain('bergjohann.com:' + locale + ':' + p.id);
				expect(sitemap()).toContain('https://bergjohann.com' + p.href);
			}
		});
	}
});
