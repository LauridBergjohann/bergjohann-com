import type { ContentPage } from '#lib/api/content.js';
import { pathFor, type Locale } from '#lib/i18n/locale.js';

export interface Post {
	id: string;
	status: 'draft' | 'published' | 'preview';
	publishedAt: string;
	image?: string;
	text: Record<Locale, { slug: string; title: string; introduction: string }>;
}

// The existing blog document is a placeholder. Add real articles here when available.
const posts: Post[] = [];

export function publishedPosts(source: readonly Post[], now = Date.now()) {
	return source
		.filter((post) => post.status === 'published' && Date.parse(post.publishedAt) <= now)
		.sort((a, b) => Date.parse(b.publishedAt) - Date.parse(a.publishedAt));
}

export function blogPage(
	locale: Locale,
	slug: string,
	page: ContentPage | undefined,
	previews: readonly Post[] = []
): ContentPage | undefined {
	if (slug && slug !== 'blog' && !slug.startsWith('blog/')) return page;
	const live = publishedPosts(posts);
	const articles = live.length ? live : previews.filter((p) => p.status === 'preview');
	if (!articles.length) return page;
	const local = !live.length;
	const label = locale === 'de' ? 'Lokale Vorschau' : 'Local preview';
	const links = articles.map(({ text, image }) => ({
		title: text[locale].title,
		href: pathFor(locale, 'blog/' + text[locale].slug),
		image
	}));
	if (page?.id === 'home') {
		const latestPosts = links.slice(0, 3).map((link, index) => ({
			...link,
			introduction: articles[index].text[locale].introduction
		}));
		return { ...page, latestPosts };
	}
	if (page?.id === 'blog') {
		const title = local ? label : locale === 'de' ? 'Neue Beiträge' : 'Latest posts';
		const hero = page.sections[0];
		if (hero?.type === 'hero') hero.introduction = page.description;
		page.sections.push({
			type: 'cardGrid',
			id: 'posts',
			title,
			headline: title,
			cardSize: 'l',
			list: links.map(({ image, ...link }, i) => ({
				...link,
				id: articles[i].id,
				image: image ? { src: image, alt: '' } : undefined
			}))
		});
		return page;
	}
	const post = articles.find(({ text }) => 'blog/' + text[locale].slug === slug);
	if (!post) return page;
	const { title, introduction } = post.text[locale];
	return {
		id: post.id,
		icon: 'notebook-pen',
		locale,
		title,
		description: introduction,
		slug,
		slugs: { en: 'blog/' + post.text.en.slug, de: 'blog/' + post.text.de.slug },
		sections: [
			{
				id: 'article',
				type: 'hero',
				composition: 'artwork',
				title,
				headline: title,
				eyebrow: local ? label : 'Blog',
				headingLevel: 1,
				introduction,
				image: post.image ? { src: post.image, alt: '', objectFit: 'contain' } : undefined
			}
		]
	};
}
