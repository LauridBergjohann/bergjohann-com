import type { BlogTag, BlogPreview } from '#lib/api/content.js';
import { pathFor, type Locale } from '#lib/i18n/locale.js';

export function filteredPosts(posts: BlogPreview[], tags: BlogTag[], query: string[]) {
	const active = tags.map((t) => t.id).filter((id) => query.includes(id));
	return {
		active,
		results: active.length ? posts.filter((p) => p.tags.some((t) => active.includes(t.id))) : posts
	};
}
export function tagged(locale: Locale, id: string) {
	return pathFor(locale, 'blog') + '?tag=' + encodeURIComponent(id);
}
export function blogDate(value: string, locale: Locale) {
	return new Intl.DateTimeFormat(locale === 'de' ? 'de-DE' : 'en-GB', {
		timeZone: 'Europe/Berlin',
		dateStyle: 'long'
	}).format(new Date(value));
}
export function readTime(minutes: number, locale: Locale) {
	return locale === 'de' ? minutes + ' Min. Lesezeit' : minutes + ' min read';
}
