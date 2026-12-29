import { extractSectionText, type VideoData } from '@page-sections/core';
import type { BlogPreview, BlogTag, ContentPage, ContentSection } from '#lib/api/content.js';
import { pathFor, type Locale } from '#lib/i18n/locale.js';
import type { ContentSource, Post } from './content-model';

export function createBlog(
	{ pages: pageDocuments, posts, tags: labels }: ContentSource,
	localized: (value: unknown, locale: Locale) => unknown
) {
	const tagsFor = (locale: Locale) =>
		Object.entries(labels).map(([id, text]) => ({ id, label: text[locale] }));

	const byDate = (a: Post, b: Post) =>
		Date.parse(b.publishedAt) - Date.parse(a.publishedAt) || a.id.localeCompare(b.id, 'en');
	function publishedPosts(source: readonly Post[] = posts, now = Date.now()) {
		return source
			.filter((post) => post.status === 'published' && Date.parse(post.publishedAt) <= now)
			.sort(byDate);
	}

	function blogPreview(post: Post, locale: Locale): BlogPreview {
		const { id, slugs, title, description, image, publishedAt, updatedAt } = post;
		const choices = tagsFor(locale);

		const sections = localized(post.sections, locale) as ContentSection[];
		const words =
			extractSectionText(sections, { code: true }).match(/[\p{L}\p{N}]+(?:[.’'-][\p{L}\p{N}]+)*/gu)
				?.length ?? 0;
		return {
			id,
			title: title[locale],
			href: pathFor(locale, slugs[locale]),
			description: description[locale],
			image: localized(image, locale) as BlogPreview['image'],
			publishedAt,
			updatedAt,
			tags: post.tags.map((tag) => {
				const match = choices.find(({ id }) => id === tag);
				if (!match) throw new Error('Unresolved tag ' + tag + ' in ' + id);
				return match;
			}),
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
	function blogPage(
		locale: Locale,
		slug: string,
		page: ContentPage | undefined,
		source: readonly Post[] = posts,
		preview = false
	): ContentPage | undefined {
		const live = publishedPosts(source);
		const teaser = (p: Post) => blogPreview(p, locale);
		if (page?.id === 'home') {
			const latestPosts = live.slice(0, 3).map(teaser);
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
		if (post.teaserFrom && !video)
			throw new Error('Unresolved teaser ' + post.teaserFrom + ' in ' + post.id);
		const projects = (post.projectIds ?? []).map((id) => {
			const project = pageDocuments.find((p) => p.id === id);
			if (!project) throw new Error('Unresolved project ' + id + ' in ' + post.id);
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
			sections: (localized(post.sections, locale) as ContentSection[]).map((section) => ({
				...section,
				reading: true
			})),
			relatedPosts: related(post, live).map(teaser)
		};
	}

	function blogSearch(locale: Locale) {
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
					extractSectionText(localized(post.sections, locale) as ContentSection[], {
						metadata: true,
						actions: true,
						code: true
					})
			};
		});
	}
	return { publishedPosts, blogPreview, blogPage, blogSearch };
}
