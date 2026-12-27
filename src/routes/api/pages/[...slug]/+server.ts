import { error, json } from '@sveltejs/kit';
import { getPage } from '#lib/server/content.js';
import { previewPosts } from '#lib/server/data/blog.preview.js';
import { blogPage } from '#lib/server/blog.js';
import { apiLocale, contentHeaders } from '#lib/server/api-locale.js';
import type { RequestHandler } from './$types';
export const GET: RequestHandler = ({ params, url }) => {
	const locale = apiLocale(url);
	const slug = params.slug ?? '';
	const page = blogPage(
		locale,
		slug,
		getPage(locale, slug),
		import.meta.env.DEV ? previewPosts : []
	);
	if (!page) error(404, locale === 'de' ? 'Seite nicht gefunden' : 'Page not found');
	return json(page, { headers: contentHeaders(locale) });
};
