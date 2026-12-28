import { error, json } from '@sveltejs/kit';
import { getPage } from '#lib/server/content.js';
import { blogPage } from '#lib/server/blog.js';
import { apiLocale, contentHeaders } from '#lib/server/api-locale.js';
import type { RequestHandler } from './$types';
export const GET: RequestHandler = ({ params, url }) => {
	const locale = apiLocale(url);
	const slug = params.slug ?? '';
	const preview = import.meta.env.DEV && url.searchParams.get('preview') === '1';
	const page = blogPage(locale, slug, getPage(locale, slug), undefined, preview);
	if (!page) error(404, locale === 'de' ? 'Seite nicht gefunden' : 'Page not found');
	const headers = contentHeaders(locale);
	if (preview) headers['cache-control'] = 'private, no-store';
	return json(page, { headers });
};
