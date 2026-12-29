import type { VideoData } from '@page-sections/core';
import type { BlogPreview, BlogTag, ContentPage, ContentSection } from '#lib/api/content.js';
import { pathFor, type Locale } from '#lib/i18n/locale.js';
import { localized } from './content';
import { pageDocuments } from './page-store';
import type { Post } from './content-model';
import labels from './data/blog/tags.json';

export const posts = Object.values(
	import.meta.glob<Post>('./data/blog/blog-*.json', { eager: true, import: 'default' })
);
const tagsFor = (locale: Locale) =>
	Object.entries(labels).map(([id, text]) => ({ id, label: text[locale] }));

const byDate = (a: Post, b: Post) =>
	Date.parse(b.publishedAt) - Date.parse(a.publishedAt) || a.id.localeCompare(b.id, 'en');
export function publishedPosts(source: readonly Post[] = posts, now = Date.now()) {
	return source
		.filter((post) => post.status === 'published' && Date.parse(post.publishedAt) <= now)
		.sort(byDate);
}

// Navigation labels, URLs, image descriptions and section registry titles do not
// contribute to reading time. Inline runs use the same text field as paragraphs.
export function articleText(value: unknown, field = ''): string {
	if (Array.isArray(value))
		return value
			.map((v) => articleText(v, field))
			.filter(Boolean)
			.join(' ');
	if (value && typeof value === 'object')
		return Object.entries(value)
			.map(([name, item]) => articleText(item, name))
			.filter(Boolean)
			.join(' ');
	return typeof value === 'string' &&
		[
			'headline',
			'text',
			'introduction',
			'description',
			'body',
			'caption',
			'code',
			'lines',
			'eyebrow',
			'label'
		].includes(field)
		? value
		: '';
}

export function blogPreview(post: Post, locale: Locale): BlogPreview {
	const { id, slugs, title, description, image, publishedAt, updatedAt } = post;
	const choices = tagsFor(locale);
	const sections = localized(post.sections, locale);
	const words = articleText(sections).match(/[\p{L}\p{N}]+(?:[.’'-][\p{L}\p{N}]+)*/gu)?.length ?? 0;
	return {
		id,
		title: title[locale],
		href: pathFor(locale, slugs[locale]),
		description: description[locale],
		image: localized(image, locale) as BlogPreview['image'],
		publishedAt,
		updatedAt,
		tags: post.tags.map((tag) => choices.find(({ id }) => id === tag)!),
		minutes: Math.max(1, Math.ceil(words / 200))
	};
}

function related(post: Post, live: Post[]) {
	const overlap = (ids: string[] = [], other: string[] = []) =>
		ids.filter((id) => other.includes(id)).length;
	return live
		.filter((p) => p.id !== post.id)
		.map((p) => ({
			p,
			projects: overlap(post.projectIds, p.projectIds),
			tags: overlap(post.tags, p.tags)
		}))
		.filter((r) => r.projects || r.tags)
		.sort((a, b) => b.projects - a.projects || b.tags - a.tags || byDate(a.p, b.p))
		.slice(0, 3)
		.map((r) => r.p);
}
export function blogPage(
	locale: Locale,
	slug: string,
	page: ContentPage | undefined,
	source: readonly Post[] = posts,
	preview = false
): ContentPage | undefined {
	const live = publishedPosts(source);
	const teaser = (p: Post) => blogPreview(p, locale);
	if (page?.id === 'home') {
		const latestPosts = live.slice(0, 3).map((p) => ({
			title: p.title[locale],
			introduction: p.description[locale],
			href: pathFor(locale, p.slugs[locale]),
			image: localized(p.image.src, locale) as string
		}));
		return { ...page, latestPosts };
	}
	if (page?.id === 'blog') {
		const tags = tagsFor(locale).filter((t) => live.some((p) => p.tags.includes(t.id)));
		return { ...page, magazine: { posts: live.map(teaser), tags } };
	}
	if (page) {
		const linked = live.filter((p) => p.projectIds?.includes(page.id));
		return linked.length ? { ...page, relatedPosts: linked.map(teaser) } : page;
	}
	if (!slug.startsWith('blog/')) return;
	const post = (preview && import.meta.env.DEV ? source : live).find(
		(p) => p.slugs[locale] === slug
	);
	if (!post) return;
	const info = teaser(post);
	const hero = post.teaserFrom
		? pageDocuments
				.find((page) => page.id === post.teaserFrom)
				?.sections.find((section) => section.type === 'hero')
		: undefined;
	const video =
		hero && 'video' in hero && hero.video
			? (localized(hero.video, locale) as VideoData)
			: undefined;
	const projects = (post.projectIds ?? []).map((id) => {
		const project = pageDocuments.find((p) => p.id === id)!;
		return {
			title: localized(project.title, locale) as string,
			href: pathFor(locale, project.slugs[locale])
		};
	});
	return {
		id: info.id,
		icon: 'notebook-pen',
		locale,
		slug,
		slugs: { ...post.slugs },
		title: info.title,
		description: info.description,
		article: {
			...info,
			projects,
			preview: !live.includes(post),
			teaser: video && {
				src: video.src,
				provider: video.provider,
				label: video.label,
				width: video.width,
				height: video.height,
				poster: info.image.src
			}
		},
		sections: localized(post.sections, locale) as ContentSection[],
		relatedPosts: related(post, live).map(teaser)
	};
}

export function blogSearch(locale: Locale) {
	return publishedPosts().map((post) => {
		const { id, title, description, image, tags } = blogPreview(post, locale);
		return {
			id,
			title,
			description,
			image: image.src,
			slug: post.slugs[locale],
			body:
				tags.map((tag: BlogTag) => tag.label).join(' ') +
				' ' +
				articleText(localized(post.sections, locale))
		};
	});
}
