import { blogOrigin } from '#lib/api/content.js';
import { pathFor, locales, type Locale } from '#lib/i18n/locale.js';
import { blogPreview, publishedPosts } from './content.js';
import { localContent } from './page-store';
import { modelSummaries } from './data/models.js';

const escape = (s: string) =>
	s
		.replaceAll('&', '&amp;')
		.replaceAll('<', '&lt;')
		.replaceAll('>', '&gt;')
		.replaceAll('"', '&quot;')
		.replaceAll("'", '&apos;');
const xml = '<?xml version="1.0" encoding="UTF-8"?>';
const url = (path: string) => escape(new URL(path, blogOrigin).href);
export function rss(locale: Locale) {
	const blog = localContent.pages.find((page) => page.id === 'blog')!;
	const link = url(pathFor(locale, blog.slugs[locale]));
	const description =
		typeof blog.description === 'string' ? blog.description : blog.description[locale];
	const items = publishedPosts()
		.slice(0, 20)
		.map((p) => {
			const { title, description, href, image, tags } = blogPreview(p, locale);
			return `<item><title>${escape(title)}</title><link>${url(href)}</link>
 <guid isPermaLink="false">bergjohann.com:${locale}:${escape(p.id)}</guid>
 <pubDate>${new Date(p.publishedAt).toUTCString()}</pubDate><description>${escape(description)}</description>
 ${tags.map((t) => '<category>' + escape(t.label) + '</category>').join('')}
 <media:content url="${url(image.src)}" medium="image" type="image/webp" width="${image.width}" height="${image.height}"><media:description>${escape(image.alt)}</media:description></media:content></item>`;
		})
		.join('\n');
	return (
		xml +
		`<rss version="2.0" xmlns:media="http://search.yahoo.com/mrss/" xmlns:atom="http://www.w3.org/2005/Atom"><channel>
 <title>Laurid Bergjohann · Blog</title><link>${link}</link><description>${escape(description)}</description><language>${locale}</language>
 <atom:link href="${link}/feed.xml" rel="self" type="application/rss+xml"/>${items}</channel></rss>`
	);
}
export function sitemap() {
	const entries = new Map<string, string | undefined>();
	const live = publishedPosts();
	for (const locale of locales) {
		for (const p of localContent.pages)
			if (p.id !== 'sections') entries.set(pathFor(locale, p.slugs[locale]), undefined);
		for (const model of modelSummaries(locale)) entries.set(model.href, undefined);
		for (const post of live)
			entries.set(pathFor(locale, post.slugs[locale]), post.updatedAt ?? post.publishedAt);
	}
	return (
		xml +
		'<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">' +
		Array.from(
			entries,
			([path, date]) =>
				'<url><loc>' +
				url(path) +
				'</loc>' +
				(date ? '<lastmod>' + escape(date) + '</lastmod>' : '') +
				'</url>'
		).join('\n') +
		'</urlset>'
	);
}
