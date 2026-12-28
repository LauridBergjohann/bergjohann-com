import { describe, expect, it } from 'vitest';
import { blogPage, publishedPosts, type Post } from './blog.js';
import { previewPosts } from './data/blog.preview.js';
import { getPage } from './content.js';

describe('monitor and blog', () => {
	it('excludes drafts, future dates and previews before sorting', () => {
		const [first, second, third] = previewPosts;
		const items: Post[] = [
			{ ...third, status: 'published' },
			{ ...second, status: 'draft' },
			{ ...second, status: 'published', publishedAt: '2027-01-01' },
			{ ...first, status: 'published' },
			...previewPosts
		];
		expect(publishedPosts(items, Date.parse('2026-04-01')).map((p) => p.id)).toEqual([
			first.id,
			third.id
		]);
	});
	it('keeps preview routes and cards out of regular requests', () => {
		expect(blogPage('de', '', getPage('de', ''))?.latestPosts).toBeUndefined();
		expect(blogPage('en', 'blog/my-vw-t3', undefined)).toBeUndefined();
		expect(blogPage('de', 'blog', getPage('de', 'blog'))?.sections).toHaveLength(1);
	});
	for (const locale of ['de', 'en'] as const) {
		it('uses the same ' + locale + ' links for desktop, index and articles', () => {
			const read = (slug: string) => blogPage(locale, slug, getPage(locale, slug), previewPosts);
			const links = read('')!.latestPosts!;
			const grid = read('blog')!.sections.find((s) => s.type === 'cardGrid');
			expect(grid?.list.map((item) => item.href)).toEqual(links.map((item) => item.href));
			for (const { href, title, introduction } of links) {
				expect(read(href.slice(4))).toMatchObject({ title, description: introduction });
			}
			const single = [{ ...previewPosts[0], image: undefined }];
			expect(blogPage(locale, '', getPage(locale, ''), single)?.latestPosts).toEqual([
				{ ...links[0], image: undefined }
			]);
		});
	}
});
